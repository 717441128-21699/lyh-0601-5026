import { create } from 'zustand';
import type { Application, Child, ClassRoom, MaterialCheckItem } from '@/types';
import { mockApplications, mockClasses, mockChildren } from '@/mock/data';
import { matchClass } from '@/utils/algorithms';
import { addDays, format } from 'date-fns';

interface ApplicationState {
  applications: Application[];
  classes: ClassRoom[];
  children: Child[];
  getApplications: () => Application[];
  getApplicationById: (id: string) => Application | undefined;
  getApplicationsByParent: (parentId: string) => Application[];
  getApplicationsByStatus: (status: Application['status']) => Application[];
  submitApplication: (data: {
    child: Omit<Child, 'id' | 'ageMonths' | 'parentId'>;
    parentId: string;
  }) => Application;
  uploadMaterial: (applicationId: string, type: 'healthCheck' | 'vaccine', file: File) => void;
  verifyMaterials: (applicationId: string) => void;
  updateApplicationStatus: (id: string, status: Application['status'], remark?: string) => void;
  lockQuota: (applicationId: string) => void;
  matchClassForChild: (child: Child) => ReturnType<typeof matchClass>;
  getClassById: (id: string) => ClassRoom | undefined;
  getChildById: (id: string) => Child | undefined;
  getChildrenByParent: (parentId: string) => Child[];
  checkMaterialCompleteness: (items: MaterialCheckItem[]) => boolean;
}

export const useApplicationStore = create<ApplicationState>((set, get) => ({
  applications: mockApplications,
  classes: mockClasses,
  children: mockChildren,

  getApplications: () => get().applications,

  getApplicationById: (id) => get().applications.find(a => a.id === id),

  getApplicationsByParent: (parentId) => 
    get().applications.filter(a => a.parentId === parentId),

  getApplicationsByStatus: (status) => 
    get().applications.filter(a => a.status === status),

  submitApplication: (data) => {
    const newChild: Child = {
      ...data.child,
      id: `child_${Date.now()}`,
      ageMonths: Math.floor(
        (Date.now() - new Date(data.child.birthday).getTime()) / (1000 * 60 * 60 * 24 * 30)
      ),
      parentId: data.parentId,
    };

    const matchResult = matchClass(newChild, get().classes);

    const newApplication: Application = {
      id: `app_${Date.now()}`,
      childId: newChild.id,
      childName: newChild.name,
      parentId: data.parentId,
      parentName: get().children.find(c => c.parentId === data.parentId)?.name || '',
      submitDate: format(new Date(), 'yyyy-MM-dd'),
      status: 'pending',
      matchedClassId: matchResult.matchedClass?.id,
      matchedClassName: matchResult.matchedClass?.name,
      materialCheckResult: [
        { name: '身份证复印件', required: true, provided: false, verified: false },
        { name: '户口本复印件', required: true, provided: false, verified: false },
        { name: '体检报告', required: true, provided: false, verified: false },
        { name: '疫苗本', required: true, provided: false, verified: false },
        { name: '一寸照片', required: true, provided: false, verified: false },
      ],
      teacherRatio: matchResult.teacherRatio,
      matchReasons: matchResult.reasons,
    };

    set(state => ({
      children: [...state.children, newChild],
      applications: [newApplication, ...state.applications],
    }));

    return newApplication;
  },

  uploadMaterial: (applicationId, type, file) => {
    set(state => ({
      applications: state.applications.map(a => {
        if (a.id !== applicationId) return a;
        const fileUpload = {
          id: `file_${Date.now()}`,
          name: file.name,
          url: '#',
          uploadDate: format(new Date(), 'yyyy-MM-dd'),
          verified: false,
        };
        const updated = type === 'healthCheck'
          ? { ...a, healthCheckReport: fileUpload }
          : { ...a, vaccineRecord: fileUpload };
        
        const materialName = type === 'healthCheck' ? '体检报告' : '疫苗本';
        return {
          ...updated,
          materialCheckResult: a.materialCheckResult.map(m =>
            m.name === materialName ? { ...m, provided: true } : m
          ),
        };
      }),
    }));
  },

  verifyMaterials: (applicationId) => {
    set(state => ({
      applications: state.applications.map(a => {
        if (a.id !== applicationId) return a;
        
        const allVerified = a.materialCheckResult.every(m => !m.required || m.verified);
        const allProvided = a.materialCheckResult.every(m => !m.required || m.provided);
        
        let newStatus: Application['status'] = a.status;
        if (!allProvided) {
          newStatus = 'materials_incomplete';
        } else if (allVerified) {
          newStatus = 'approved';
        } else {
          newStatus = 'reviewing';
        }

        return {
          ...a,
          status: newStatus,
          materialCheckResult: a.materialCheckResult.map(m =>
            m.provided ? { ...m, verified: true } : m
          ),
        };
      }),
    }));
  },

  updateApplicationStatus: (id, status, remark) => {
    set(state => ({
      applications: state.applications.map(a =>
        a.id === id ? { ...a, status, remark } : a
      ),
    }));
  },

  lockQuota: (applicationId) => {
    set(state => ({
      applications: state.applications.map(a =>
        a.id === applicationId
          ? {
              ...a,
              quotaLocked: true,
              lockExpireDate: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
              status: 'approved',
            }
          : a
      ),
    }));
  },

  matchClassForChild: (child) => matchClass(child, get().classes),

  getClassById: (id) => get().classes.find(c => c.id === id),

  getChildById: (id) => get().children.find(c => c.id === id),

  getChildrenByParent: (parentId) => 
    get().children.filter(c => c.parentId === parentId),

  checkMaterialCompleteness: (items) => 
    items.every(m => !m.required || (m.provided && m.verified)),
}));
