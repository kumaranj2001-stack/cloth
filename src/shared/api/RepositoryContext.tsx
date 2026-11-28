import React, { createContext, useContext, useMemo } from 'react';
import {
  IVariantRepository,
  IInvoiceRepository,
  IInventoryRepository,
  ICustomerRepository,
  IStoreRepository,
  IAlterationRepository,
} from './contracts/IRepositories';
import { MockVariantRepository } from './adapters/mock/MockVariantRepository';
import { MockInvoiceRepository } from './adapters/mock/MockInvoiceRepository';
import {
  MockInventoryRepository,
  MockCustomerRepository,
  MockStoreRepository,
  MockAlterationRepository,
} from './adapters/mock/MockOtherRepositories';

export interface RepositoryContextType {
  variantRepo: IVariantRepository;
  invoiceRepo: IInvoiceRepository;
  inventoryRepo: IInventoryRepository;
  customerRepo: ICustomerRepository;
  storeRepo: IStoreRepository;
  alterationRepo: IAlterationRepository;
}

const RepositoryContext = createContext<RepositoryContextType | null>(null);

export const RepositoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Phase 1: Initialize local/mock adapters (or Firebase adapters when configured)
  // Phase 2: Swap these instantiated classes with Postgres/Supabase adapters here in this single file!
  const repositories = useMemo<RepositoryContextType>(() => {
    return {
      variantRepo: new MockVariantRepository(),
      invoiceRepo: new MockInvoiceRepository(),
      inventoryRepo: new MockInventoryRepository(),
      customerRepo: new MockCustomerRepository(),
      storeRepo: new MockStoreRepository(),
      alterationRepo: new MockAlterationRepository(),
    };
  }, []);

  return (
    <RepositoryContext.Provider value={repositories}>
      {children}
    </RepositoryContext.Provider>
  );
};

export const useRepositories = (): RepositoryContextType => {
  const context = useContext(RepositoryContext);
  if (!context) {
    throw new Error('useRepositories must be used within a RepositoryProvider');
  }
  return context;
};
