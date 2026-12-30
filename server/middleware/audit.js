import AuditLog from '../models/AuditLog.js';

export function logAudit(req, { action, resource, status = 'success', details, block }) {
  return AuditLog.create({
    actor: req.actor?.name,
    role: req.actor?.role,
    action,
    resource,
    status,
    details,
    blockIndex: block?.index,
    blockHash: block?.hash,
  });
}
