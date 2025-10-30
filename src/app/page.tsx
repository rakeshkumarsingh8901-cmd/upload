import { getFiles } from '@/app/actions';
import FileList from '@/components/FileList';
import UploadButton from '@/components/UploadButton';
import { FileText } from 'lucide-react';

export default async function Home() {
  const files = await getFiles();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-primary"
            >
              <path
                d="M13 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V9L13 2Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="hsl(var(--primary) / 0.1)"
              />
              <path
                d="M13 2V9H20"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <h1 className="text-2xl font-bold tracking-tight font-headline">FileVerse</h1>
          </div>
          <UploadButton />
        </div>
      </header>
      <main className="container mx-auto px-4 py-8 md:px-6">
        <FileList initialFiles={files} />
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>Built with Next.js, Firebase, and GenAI.</p>
      </footer>
    </div>
  );
}
