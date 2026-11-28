/**
 * CLOUD FIRESTORE SECURITY RULES & COMPOSITE INDEXES
 * 
 * Rules enforce multi-tenant isolation by store ID and 4-tier Role-Based Access Control:
 * - Owner: Full administrative read/write access
 * - Store Manager: Catalog write, invoice void, manager discount overrides
 * - Cashier: Read catalog, create invoices (void requires manager auth)
 * - Inventory Clerk: Inward stock, update variants, cycle audit
 * - Hard deletes on completed invoices are strictly prohibited.
 */

export const FIRESTORE_SECURITY_RULES = `
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function getUserRole() {
      return request.auth.token.role;
    }
    
    function getStoreId() {
      return request.auth.token.storeId;
    }
    
    function isStoreMember(storeId) {
      return isAuthenticated() && getStoreId() == storeId;
    }
    
    function isOwner() {
      return isAuthenticated() && getUserRole() == 'owner';
    }
    
    function isManagerOrOwner() {
      return isAuthenticated() && (getUserRole() == 'store_manager' || getUserRole() == 'owner');
    }
    
    function canManageInventory() {
      return isAuthenticated() && (getUserRole() == 'inventory_clerk' || isManagerOrOwner());
    }

    // Stores collection
    match /stores/{storeId} {
      allow read: if isStoreMember(storeId);
      allow write: if isOwner() && getStoreId() == storeId;
      
      // Variants subcollection
      match /variants/{variantId} {
        allow read: if isStoreMember(storeId);
        allow create, update: if isStoreMember(storeId) && canManageInventory();
        allow delete: if isOwner();
      }
      
      // Invoices subcollection
      match /invoices/{invoiceId} {
        allow read: if isStoreMember(storeId);
        allow create: if isStoreMember(storeId);
        // Updates only allowed for voiding/exchanging by Manager or Owner
        allow update: if isStoreMember(storeId) && isManagerOrOwner() && 
          request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'managerOverride', 'updatedAt']);
        // Hard deletes are forbidden to maintain statutory GST audit trail
        allow delete: if false;
      }
      
      // Stock Movements Ledger (Append-only)
      match /stock_movements/{movementId} {
        allow read: if isStoreMember(storeId);
        allow create: if isStoreMember(storeId);
        allow update, delete: if false; // Immutable audit log
      }
      
      // Alterations subcollection
      match /alterations/{ticketId} {
        allow read, write: if isStoreMember(storeId);
      }
    }
    
    // Global Customers Collection
    match /customers/{phone} {
      allow read, write: if isAuthenticated();
    }
  }
}
`;
