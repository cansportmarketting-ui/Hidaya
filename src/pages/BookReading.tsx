import { useState } from 'react';
import { Search, Plus, BookOpen, List, Trash2, Pencil, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  useBooks, useAddBook, useDeleteBook,
  useReadingLogs, useAddReadingLog, useUpdateReadingLog, useDeleteReadingLog,
} from '@/hooks/useBooks';
import { useStudents } from '@/hooks/useStudents';
import BookFormDialog from '@/components/books/BookFormDialog';
import ReadingLogFormDialog from '@/components/books/ReadingLogFormDialog';

export default function BookReading() {
  const [tab, setTab] = useState('logs');
  const [search, setSearch] = useState('');
  const [bookFormOpen, setBookFormOpen] = useState(false);
  const [logFormOpen, setLogFormOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'book' | 'log'; id: string } | null>(null);

  const { data: books = [], isLoading: booksLoading } = useBooks();
  const { data: logs = [], isLoading: logsLoading } = useReadingLogs();
  const { data: students = [] } = useStudents();

  const addBook = useAddBook();
  const deleteBook = useDeleteBook();
  const addLog = useAddReadingLog();
  const updateLog = useUpdateReadingLog();
  const deleteLog = useDeleteReadingLog();

  const filteredBooks = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    (b.author ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const filteredLogs = logs.filter((l: any) =>
    (l.students?.full_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (l.books_catalog?.title ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const handleAddBook = (values: any) => {
    addBook.mutate(values, { onSuccess: () => setBookFormOpen(false) });
  };

  const handleLogSubmit = (values: any) => {
    const payload = {
      ...values,
      pages_read: values.pages_read || null,
      rating: values.rating || null,
      start_date: values.start_date || null,
      finish_date: values.finish_date || null,
      summary: values.summary || null,
      teacher_feedback: values.teacher_feedback || null,
    };
    if (editingLog) {
      updateLog.mutate({ id: editingLog.id, ...payload }, {
        onSuccess: () => { setLogFormOpen(false); setEditingLog(null); },
      });
    } else {
      addLog.mutate(payload, { onSuccess: () => setLogFormOpen(false) });
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'book') deleteBook.mutate(deleteTarget.id);
    else deleteLog.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Book Reading Program</h1>
          <p className="text-sm text-muted-foreground">
            {books.length} books · {logs.length} reading logs
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={() => setBookFormOpen(true)}>
            <BookOpen className="w-4 h-4" /> Add Book
          </Button>
          <Button className="gradient-primary text-primary-foreground shadow-card gap-2" onClick={() => { setEditingLog(null); setLogFormOpen(true); }}>
            <Plus className="w-4 h-4" /> Add Reading Log
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search books or students..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="logs" className="gap-1.5"><List className="w-3.5 h-3.5" /> Reading Logs</TabsTrigger>
          <TabsTrigger value="catalog" className="gap-1.5"><BookOpen className="w-3.5 h-3.5" /> Book Catalog</TabsTrigger>
        </TabsList>

        {/* Reading Logs Tab */}
        <TabsContent value="logs" className="mt-4">
          <div className="grid gap-3">
            {logsLoading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}

            {!logsLoading && filteredLogs.map((log: any) => (
              <div key={log.id} className="bg-card rounded-xl shadow-card p-4 hover:shadow-elevated transition-shadow">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{log.books_catalog?.title ?? 'Unknown Book'}</p>
                      <p className="text-xs text-muted-foreground">
                        {log.students?.full_name ?? 'Unknown'} ({log.students?.student_code})
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {log.start_date && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                            Started: {log.start_date}
                          </Badge>
                        )}
                        {log.finish_date && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-success/10 text-success">
                            Finished: {log.finish_date}
                          </Badge>
                        )}
                        {log.pages_read > 0 && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                            {log.pages_read} pages
                          </Badge>
                        )}
                        {log.rating && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 gap-0.5">
                            <Star className="w-3 h-3 fill-accent text-accent" /> {log.rating}/5
                          </Badge>
                        )}
                      </div>
                      {log.summary && <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{log.summary}</p>}
                      {log.teacher_feedback && <p className="text-xs text-primary mt-1 italic">"{log.teacher_feedback}"</p>}
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => {
                      setEditingLog({
                        id: log.id,
                        student_id: log.student_id,
                        book_id: log.book_id,
                        start_date: log.start_date,
                        finish_date: log.finish_date,
                        pages_read: log.pages_read,
                        rating: log.rating,
                        summary: log.summary,
                        teacher_feedback: log.teacher_feedback,
                      });
                      setLogFormOpen(true);
                    }}>
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteTarget({ type: 'log', id: log.id })}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            {!logsLoading && filteredLogs.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No reading logs yet. Start by adding one!</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Book Catalog Tab */}
        <TabsContent value="catalog" className="mt-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {booksLoading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}

            {!booksLoading && filteredBooks.map(book => (
              <div key={book.id} className="bg-card rounded-xl shadow-card p-4 hover:shadow-elevated transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-sm">{book.title}</p>
                    {book.author && <p className="text-xs text-muted-foreground mt-0.5">by {book.author}</p>}
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteTarget({ type: 'book', id: book.id })}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
                <div className="flex gap-1.5 mt-2">
                  {book.category && (
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/30 text-primary">{book.category}</Badge>
                  )}
                  {book.level && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{book.level}</Badge>
                  )}
                </div>
              </div>
            ))}

            {!booksLoading && filteredBooks.length === 0 && (
              <div className="text-center py-12 text-muted-foreground col-span-full">
                <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No books in catalog. Add some books first!</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <BookFormDialog open={bookFormOpen} onOpenChange={setBookFormOpen} onSubmit={handleAddBook} loading={addBook.isPending} />
      <ReadingLogFormDialog
        open={logFormOpen}
        onOpenChange={(o) => { setLogFormOpen(o); if (!o) setEditingLog(null); }}
        onSubmit={handleLogSubmit}
        loading={addLog.isPending || updateLog.isPending}
        books={books}
        students={students}
        defaultValues={editingLog}
        isEdit={!!editingLog}
      />
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteTarget?.type === 'book' ? 'Book' : 'Reading Log'}?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
