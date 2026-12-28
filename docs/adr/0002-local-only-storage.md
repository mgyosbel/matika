# Local-only storage, no accounts in v1

All Learner data (profiles, progress, full attempt log) lives in IndexedDB on the device, with export/import as backup. No backend means no child-data compliance burden (GDPR-K) and offline use by default; the cost is no cross-device sync until accounts are added.
