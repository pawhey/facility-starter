import { Router } from 'express';
import * as Forms from './controllers/formsController.js';
import * as Subs from './controllers/submissionsController.js';
import * as Exporter from './controllers/exportController.js';
import * as Users from './controllers/usersController.js';
import * as Auth from './controllers/authController.js';
import { requireAdmin, requireAuth, requireLeaderOrAdmin, requireSupervisorOrAdmin, requireTechnicianOrSupervisorOrAdmin } from './middleware/auth.js';
import * as Corrective from './controllers/correctiveController.js';
import * as Sparepart from './controllers/sparepartController.js';
import { stream as EventsStream } from './services/events.js';
import * as Machines from './controllers/machinesController.js';
import * as TPM from './controllers/tpmController.js';
import * as WorkOrder from './controllers/workOrderController.js';
import * as Daily from './controllers/dailyController.js';
import * as Email from './controllers/emailController.js';

const r = Router();

// forms
r.get('/forms', requireAuth, Forms.listFormsRoute);
r.get('/forms/:id', requireAuth, Forms.getFormById);
r.post('/forms', requireAdmin, Forms.createOrUpdateForm);
r.delete('/forms/:id', requireAdmin, Forms.deleteForm);
r.post('/forms/import-template', requireAdmin, Forms.importTemplate);

// submissions
r.post('/forms/:id/submit', requireTechnicianOrSupervisorOrAdmin, Subs.submitValues);
r.get('/forms/:id/submissions', requireAuth, Subs.listSubmissions);
r.get('/forms/:id/submissions/:sid', requireAdmin, Subs.getSubmission);
r.put('/forms/:id/submissions/:sid', requireAdmin, Subs.updateSubmission);
r.delete('/forms/:id/submissions/:sid', requireAdmin, Subs.removeSubmission);

// export
r.get('/forms/:id/export.xlsx', requireAuth, Exporter.exportXlsx);
r.post('/export', requireAuth, Exporter.generateExport);
r.get('/export', requireAuth, Exporter.listExports);
r.get('/export/:id/download', requireAuth, Exporter.downloadExport);
r.post('/export/:id/regenerate', requireAuth, Exporter.regenerateExport);
r.put('/export/:id', requireAuth, Exporter.updateExport);
r.delete('/export/:id', requireAuth, Exporter.deleteExport);

// auth
r.post('/auth/login', Auth.login);
r.post('/auth/logout', requireAuth, Auth.logout);
r.get('/auth/me', requireAuth, Auth.me);

// users (admin only)
r.get('/users', requireAdmin, Users.list);
r.post('/users', requireAdmin, Users.create);
r.delete('/users/:id', requireAdmin, Users.remove);
r.put('/users/:id/password', requireAdmin, Users.changePassword);
r.put('/users/:id', requireAdmin, Users.update);
r.get('/users/login-logs', requireAdmin, Users.getLoginLogsController);
r.get('/users/config', requireAdmin, Users.getConfig);
r.put('/users/config/:key', requireAdmin, Users.updateConfigEndpoint);

// corrective
r.post('/corrective', requireAuth, Corrective.create);
r.get('/corrective', requireAuth, Corrective.list);
r.get('/corrective/export.txt', requireAuth, Corrective.textExport);
r.get('/corrective/export.xlsx', requireAuth, Corrective.exportXlsx);
r.get('/corrective/:id', requireAuth, Corrective.detail);
r.delete('/corrective/:id', requireAdmin, Corrective.remove);
r.get('/corrective/options/places', requireAuth, Corrective.places);
r.get('/corrective/options/machines', requireAuth, Corrective.machines);
r.get('/corrective/options/equipment', requireAuth, Corrective.equipment);
r.get('/corrective/next-index', requireAuth, Corrective.nextIndex);
r.post('/corrective/items/:id/done', requireAuth, Corrective.setItemDone);
r.post('/corrective/items/:id/approve', requireSupervisorOrAdmin, Corrective.approveItem);
r.post('/corrective/items/:id/reject', requireSupervisorOrAdmin, Corrective.rejectItem);

// sparepart usage
r.post('/spareparts/in', requireAuth, Sparepart.createInput);
r.post('/spareparts/out', requireAuth, Sparepart.createOutput);
r.post('/spareparts', requireAuth, Sparepart.create);
r.get('/spareparts', requireAuth, Sparepart.list);
r.put('/spareparts/:id', requireAdmin, Sparepart.update);
r.delete('/spareparts/:id', requireAdmin, Sparepart.remove);
r.get('/spareparts/export.xlsx', requireAuth, Sparepart.exportXlsx);
r.post('/spareparts/send-notification', requireAuth, Sparepart.sendManualNotification);
r.get('/spareparts/stream', Sparepart.stream);

// sparepart items management
r.get('/sparepart-items', requireAuth, Sparepart.listItems);
r.post('/sparepart-items', requireAdmin, Sparepart.createItem);
r.put('/sparepart-items/:id', requireAdmin, Sparepart.updateItem);
r.delete('/sparepart-items/:id', requireAdmin, Sparepart.removeItem);
r.get('/sparepart-items/stock', requireAuth, Sparepart.getStock);

// realtime events (SSE)
r.get('/events/stream', EventsStream);

// machines (TPM catalog)
r.get('/machines', requireAuth, Machines.list);
r.post('/machines', requireAdmin, Machines.create);
r.get('/machines/:id', requireAuth, Machines.detail);
r.put('/machines/:id', requireAdmin, Machines.update);
r.delete('/machines/:id', requireAdmin, Machines.remove);
r.post('/machines/:id/photo', requireAdmin, Machines.uploadPhoto);
r.post('/machines/:id/manual', requireAdmin, Machines.uploadManual);
r.post('/machines/:id/wi', requireAdmin, Machines.uploadWI);

// TPM assignments and tasks
r.get('/tpm/assignments', requireSupervisorOrAdmin, TPM.listAllAssignments);
r.get('/tpm/assignments/by-user', requireAuth, TPM.listAssignmentsForUser);
r.get('/tpm/technicians', requireAuth, TPM.listTechnicians);
r.post('/tpm/assignments', requireSupervisorOrAdmin, TPM.createAssign);
r.post('/tpm/assignments/bulk', requireSupervisorOrAdmin, TPM.createAssignBulk);
r.get('/tpm/assignments/export.xlsx', requireSupervisorOrAdmin, TPM.exportAssignmentsXlsx);
r.post('/tpm/assignments/:id/pending', requireAuth, TPM.pendingHandover);
r.put('/tpm/assignments/:id', requireSupervisorOrAdmin, TPM.updateAssign);
r.delete('/tpm/assignments/:id', requireSupervisorOrAdmin, TPM.removeAssign);
r.get('/tpm/tasks', requireAuth, TPM.listTasks);
r.get('/tpm/approvals', requireSupervisorOrAdmin, TPM.approvalsList);
r.post('/tpm/approvals/:id/approve', requireSupervisorOrAdmin, TPM.approvalsApprove);

// Corrective: claim & list pending-mine
r.post('/corrective/items/:id/claim', Corrective.claimItem);
r.get('/corrective/pending-mine', Corrective.listPendingMine);

// Work Orders
r.post('/workorder', requireAuth, WorkOrder.create);
r.get('/workorder/:type', requireAuth, WorkOrder.listByType);
r.get('/workorder/status/:status', requireAuth, WorkOrder.listByStatus);
r.get('/workorder/my-submitted', requireAuth, WorkOrder.listMySubmitted);
r.get('/workorder/my-approved', requireAuth, WorkOrder.listMyApproved);
r.get('/workorder/:id', requireAuth, WorkOrder.detail);
r.post('/workorder/:id/approve', requireSupervisorOrAdmin, WorkOrder.approve);
r.post('/workorder/:id/start', requireAuth, WorkOrder.start);
r.post('/workorder/:id/complete', requireAuth, WorkOrder.complete);
r.post('/workorder/:id/update', requireAuth, WorkOrder.addUpdate);

// Daily assignments
r.get('/daily/assignments', requireAuth, Daily.ensureDailyAssignments);
r.get('/daily/assignments/list', requireAdmin, Daily.listDailyAssignments);
r.get('/daily/assignments/user', requireAuth, Daily.listUserDailyAssignments);
r.get('/daily/assignments/available', requireAuth, Daily.listAvailableAssignments);
r.post('/daily/assignments/:id/claim', requireAuth, Daily.claimAssignment);
r.post('/daily/assignments/:id/complete', requireAuth, Daily.completeAssignment);
r.post('/daily/assignments/reset', requireAdmin, Daily.resetDailyAssignments);
r.get('/daily/stats', requireAuth, Daily.getDailyStats);
r.get('/daily/machines', requireAuth, Daily.listMachinesWithDailyForms);
r.post('/daily/assignments/bulk-assign', requireAdmin, Daily.bulkAssignUsers);

r.get('/email/status', requireAuth, Email.getEmailStatus);

export default r;
