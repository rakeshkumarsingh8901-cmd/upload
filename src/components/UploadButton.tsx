'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload, FileUp, Loader2, Sparkles, CheckCircle2, XCircle } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import { addFileRecord, generateDescription, generateTags } from '@/app/actions';
import { v4 as uuidv4 } from 'uuid';

export default function UploadButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Upload className="mr-2 h-4 w-4" />
          Upload File
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload a file</DialogTitle>
        </DialogHeader>
        <UploadDropzone onClose={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function UploadDropzone({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [status, setStatus] = useState<'UPLOADING' | 'GENERATING' | 'SAVING' | 'DONE' | 'ERROR' | null>(null);
  
  const startUpload = (file: File) => {
    if (!file) return;

    setIsUploading(true);
    setStatus('UPLOADING');
    setUploadProgress(0);

    const storageRef = ref(storage, `files/${uuidv4()}-${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      },
      (error) => {
        console.error("Upload Error:", error);
        setStatus('ERROR');
        toast({ variant: 'destructive', title: 'Upload Failed', description: 'Could not upload the file.' });
        setIsUploading(false);
      },
      async () => {
        try {
          setStatus('GENERATING');
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);

          const { description } = await generateDescription(file.name);
          const { tags } = await generateTags(description);

          setStatus('SAVING');
          await addFileRecord({
            name: file.name,
            description: description,
            url: downloadURL,
            path: uploadTask.snapshot.ref.fullPath,
            size: file.size,
            type: file.type,
            tags: tags,
          });

          setStatus('DONE');
          toast({ title: 'Upload Successful!', description: `${file.name} is now available.` });
          setTimeout(() => onClose(), 1000);
        } catch (e) {
            console.error("Post-upload error:", e);
            setStatus('ERROR');
            toast({ variant: 'destructive', title: 'Processing Failed', description: 'Could not process the uploaded file.' });
        } finally {
            setIsUploading(false);
        }
      }
    );
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => startUpload(acceptedFiles[0]),
    multiple: false,
  });

  const StatusDisplay = () => {
    switch (status) {
      case 'UPLOADING':
        return <div className="text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin" />
            <p className="mt-2 text-sm font-medium">Uploading...</p>
            <Progress value={uploadProgress} className="mt-2 h-2 w-full" />
          </div>;
      case 'GENERATING':
        return <div className="text-center">
            <Sparkles className="mx-auto h-6 w-6 animate-pulse text-primary" />
            <p className="mt-2 text-sm font-medium">Generating metadata...</p>
          </div>;
      case 'SAVING':
        return <div className="text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin" />
            <p className="mt-2 text-sm font-medium">Saving file...</p>
          </div>;
      case 'DONE':
        return <div className="text-center">
            <CheckCircle2 className="mx-auto h-6 w-6 text-green-500" />
            <p className="mt-2 text-sm font-medium">Complete!</p>
          </div>;
      case 'ERROR':
        return <div className="text-center">
            <XCircle className="mx-auto h-6 w-6 text-destructive" />
            <p className="mt-2 text-sm font-medium">Upload Failed</p>
            <Button onClick={() => setStatus(null)} variant="outline" className="mt-4">Try Again</Button>
          </div>;
      default:
        return <div className="text-center">
            <FileUp className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-2">{isDragActive ? "Drop the file here" : "Drag & drop a file or click to upload"}</p>
            <p className="text-xs text-muted-foreground">Any file type, up to 100MB.</p>
          </div>;
    }
  };

  return (
    <div {...getRootProps()} className={`mt-4 rounded-lg border-2 border-dashed p-10 transition-colors ${isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary'} ${isUploading ? 'pointer-events-none' : 'cursor-pointer'}`}>
      <input {...getInputProps()} />
      <StatusDisplay />
    </div>
  );
}
