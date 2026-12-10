# Onboarding
- Concepts use versioned, bounded workspace_extensions rows scoped by org/workspace and one extension key per step; compare-and-set writes refuse stale tabs, so newer concepts are never overwritten.
- Confirmation continues through confirm_business_profile and save_business_answers; concepts are not business facts, so autosave cannot change AI knowledge.
- Basics concepts follow the confirmed profile revision, and question concepts follow their confirmed answer baseline; persist a goal's stable request identity before insertion, so reloads do not replay or duplicate goals.
- DocumentsWorkspace is shared by the original documents route and onboarding, so upload security and extraction do not fork.
- Current workspace_extensions write policies require organization admin as well as explicit workspace access; editors retain existing confirmation but see draft persistence as unavailable until a separately approved permission change.
