'use client';

import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  type Firestore,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Bank } from '@/context/app-context';

type BankPayload = Omit<Bank, 'id' | 'userId' | 'status'>;

/**
 * Adds a new bank account document to a user's collection in Firestore.
 *
 * @param firestore - The Firestore instance.
 * @param userId - The ID of the user.
 * @param bankData - The data for the new bank account.
 * @param isVerified - Whether the bank account should be added with a 'Verified' status.
 * @returns A Promise that resolves with the new document's ID, or null on failure.
 */
export async function addBankAccount(
  firestore: Firestore,
  userId: string,
  bankData: BankPayload,
  isVerified: boolean = false
): Promise<string | null> {
  const collectionRef = collection(firestore, 'users', userId, 'bank_accounts');
  const payload = {
    ...bankData,
    userId,
    status: isVerified ? 'Verified' : 'Pending',
  };

  try {
    const docRef = await addDoc(collectionRef, payload);
    return docRef.id;
  } catch (error) {
    const permissionError = new FirestorePermissionError({
      path: collectionRef.path,
      operation: 'create',
      requestResourceData: payload,
    });
    errorEmitter.emit('permission-error', permissionError);
    return null;
  }
}

/**
 * Removes a bank account document from a user's collection in Firestore.
 *
 * @param firestore - The Firestore instance.
 * @param userId - The ID of the user.
 * @param bankId - The ID of the bank account document to remove.
 * @returns A Promise that resolves when the operation is complete.
 */
export async function removeBankAccount(
  firestore: Firestore,
  userId: string,
  bankId: string
): Promise<void> {
  const docRef = doc(firestore, 'users', userId, 'bank_accounts', bankId);

  try {
    await deleteDoc(docRef);
  } catch (error) {
    const permissionError = new FirestorePermissionError({
      path: docRef.path,
      operation: 'delete',
    });
    errorEmitter.emit('permission-error', permissionError);
  }
}
