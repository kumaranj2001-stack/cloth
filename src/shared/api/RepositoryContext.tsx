import React, { createContext, useContext, useMemo } from 'react';
import {
  IVariantRepository,
  IInvoiceRepository,
  IInventoryRepository,
  ICustomerRepository,
  IStoreRepository,
  IAlterationRepository,
} from './contracts/IRepositories';
import { DesktopVariantRepository } from './adapters/desktop/DesktopVariantRepository';
import { DesktopInvoiceRepository } from './adapters/desktop/DesktopInvoiceRepository';
import {
  DesktopInventoryRepository,
  DesktopCustomerRepository,
  DesktopStoreRepository,
  DesktopAlterationRepository,
} from './adapters/desktop/DesktopOtherRepositories';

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
  // Desktop Backend Service Repository Adapters (decoupled from browser localStorage sandbox)
  // Fully memoized using useMemo to prevent downstream consumer components from re-rendering infinitely
  const repositories = useMemo<RepositoryContextType>(() => {
    return {
      variantRepo: new DesktopVariantRepository(),
      invoiceRepo: new DesktopInvoiceRepository(),
      inventoryRepo: new DesktopInventoryRepository(),
      customerRepo: new DesktopCustomerRepository(),
      storeRepo: new DesktopStoreRepository(),
      alterationRepo: new DesktopAlterationRepository(),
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
