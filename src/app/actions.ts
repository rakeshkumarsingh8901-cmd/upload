'use server';

import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db, storage } from '@/lib/firebase';
import { deleteObject, ref } from 'firebase/storage';
import { revalidatePath } from 'next/cache';
import type { FileVerseFile } from '@/lib/types';
import { generateFileDescription } from '@/ai/flows/generate-file-description';
import { suggestFileTags } from '@/ai/flows/suggest-file-tags';


const filesCollection = collection(db, 'files');

export async function getFiles() {
  try {
    const q = query(filesCollection, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const files: FileVerseFile[] = [];
    querySnapshot.forEach((doc) => {
      files.push({ id: doc.id, ...doc.data() } as FileVerseFile);
    });
    return files;
  } catch(error) {
    console.error("Error fetching files: ", error);
    // This might happen if Firestore is not set up correctly.
    // Return an empty array to prevent the app from crashing.
    return [];
  }
}

export async function addFileRecord(fileData: Omit<FileVerseFile, 'id' | 'createdAt'>) {
  try {
    const docRef = await addDoc(filesCollection, {
      ...fileData,
      createdAt: serverTimestamp(),
    });
    revalidatePath('/');
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error("Error adding document: ", error);
    return { success: false, error: 'Failed to add file record.' };
  }
}

export async function updateFile(id: string, name: string, description: string, tags: string[]) {
  const fileDoc = doc(db, 'files', id);
  await updateDoc(fileDoc, { name, description, tags });
  revalidatePath('/');
}

export async function deleteFile(id: string, path: string) {
  // Delete file from storage
  const fileRef = ref(storage, path);
  await deleteObject(fileRef);

  // Delete doc from firestore
  const fileDoc = doc(db, 'files', id);
  await deleteDoc(fileDoc);

  revalidatePath('/');
}

export async function generateDescription(filename: string): Promise<{ description: string }> {
  try {
    const result = await generateFileDescription({ filename });
    return { description: result.description };
  } catch (error) {
    console.error("Error generating description:", error);
    return { description: '' };
  }
}

export async function generateTags(description: string): Promise<{ tags: string[] }> {
    if (!description) {
        return { tags: [] };
    }
  try {
    const result = await suggestFileTags({ fileDescription: description });
    return { tags: result.tags };
  } catch (error) {
    console.error("Error generating tags:", error);
    return { tags: [] };
  }
}
