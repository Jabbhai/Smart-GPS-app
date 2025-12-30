'use client';
import { sendEmailVerification as firebaseSendEmailVerification, User } from 'firebase/auth';

/**
 * Sends a verification email to the user.
 * This is a non-blocking operation.
 * 
 * Note: The email template (sender name, subject, body) can be customized
 * in your Firebase project console under Authentication -> Templates.
 * 
 * @param user The Firebase user object.
 */
export function sendVerificationEmail(user: User): Promise<void> {
  return firebaseSendEmailVerification(user);
}
