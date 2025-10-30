'use client';

import type { FileVerseFile } from '@/lib/types';
import { FileCard } from '@/components/FileCard';
import { AnimatePresence, motion } from 'framer-motion';
import { Frown } from 'lucide-react';

export default function FileList({ initialFiles }: { initialFiles: FileVerseFile[] }) {
  if (initialFiles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20 p-12 text-center mt-10">
        <Frown className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold text-foreground">No files yet</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Upload your first file to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <AnimatePresence>
        {initialFiles.map((file) => (
          <motion.div
            key={file.id}
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3 }}
          >
            <FileCard file={file} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
