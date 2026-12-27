import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Note } from '../../types/Note';
import { createNote, deleteNote, fetchNotes, updateNote } from '../../services/noteService';
import { fetchAccounts } from '../../services/holdingsService';
import { fetchSymbols } from '../../services/symbolService';

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './notes.html',
  styleUrl: './notes.css',
})
export class Notes implements OnInit {
  notes: Note[] = [];
  loading = true;
  error: string | null = null;
  selected: Note | null = null;
  edited: Note | null = null;
  saving = false;
  saveError: string | null = null;
  accountNames: string[] = [];
  symbolNames: string[] = [];
  selectedSymbol = '';

  ngOnInit(): void {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading = true;
    this.error = null;
    try {
      const [notes, accounts, symbols] = await Promise.all([
        fetchNotes(this.selectedSymbol || undefined),
        fetchAccounts(),
        fetchSymbols(),
      ]);
      this.notes = notes;
      this.accountNames = accounts.map((account) => account.name);
      this.symbolNames = symbols.map((symbol) => symbol.name);
    } catch (err) {
      this.error = err instanceof Error ? err.message : 'Failed to load notes';
    } finally {
      this.loading = false;
    }
  }

  get current(): Note | null {
    return this.edited || this.selected;
  }

  get hasChanges(): boolean {
    return !!this.selected && !!this.edited && JSON.stringify(this.edited) !== JSON.stringify(this.selected);
  }

  today(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  add(): void {
    const note: Note = { id: 0, date: this.today(), account: '', symbol1: null, symbol2: null, review_result: null, note: '' };
    this.selected = note;
    this.edited = { ...note };
  }

  open(note: Note): void {
    this.selected = note;
    this.edited = { ...note };
  }

  setField(field: keyof Note, event: Event): void {
    if (!this.edited) return;
    const value = (event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
    (this.edited as unknown as Record<string, unknown>)[field] = value || null;
  }

  async save(): Promise<void> {
    if (!this.hasChanges || !this.edited || !this.selected) return;
    this.saving = true;
    this.saveError = null;
    try {
      const saved = this.selected.id === 0
        ? await createNote(this.edited)
        : await updateNote(this.selected.id, this.edited);
      this.notes = this.selected.id === 0
        ? [saved, ...this.notes]
        : this.notes.map((note) => note.id === saved.id ? saved : note);
      this.selected = null;
      this.edited = null;
    } catch (err) {
      this.saveError = err instanceof Error ? err.message : 'Failed to save note';
    } finally {
      this.saving = false;
    }
  }

  async remove(): Promise<void> {
    if (!this.selected || this.selected.id === 0 || !confirm('Delete this note?')) return;
    this.saving = true;
    this.saveError = null;
    try {
      await deleteNote(this.selected.id);
      this.notes = this.notes.filter((note) => note.id !== this.selected!.id);
      this.selected = null;
      this.edited = null;
    } catch (err) {
      this.saveError = err instanceof Error ? err.message : 'Failed to delete note';
    } finally {
      this.saving = false;
    }
  }

  back(): void {
    this.selected = null;
    this.edited = null;
  }

  onSymbolFilter(event: Event): void {
    this.selectedSymbol = (event.target as HTMLSelectElement).value;
    void this.load();
  }
}
