import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Upload } from '../../types/Upload';
import { fetchUploads, fetchUploadById, updateUpload, uploadFile } from '../../services/uploadsService';

@Component({
  selector: 'app-uploads',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './uploads.html',
  styleUrl: './uploads.css',
})
export class Uploads implements OnInit {
  uploads: Upload[] = [];
  loading = true;
  error: string | null = null;
  selectedId: number | null = null;
  upload: Upload | null = null;
  notes = '';
  saving = false;
  saveError: string | null = null;

  ngOnInit(): void {
    void this.reload();
  }

  async reload(): Promise<void> {
    this.loading = true;
    this.error = null;
    try {
      this.uploads = await fetchUploads();
    } catch (err) {
      this.error = err instanceof Error ? err.message : 'Failed to load uploads';
      this.uploads = [];
    } finally {
      this.loading = false;
    }
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.loading = true;
    this.error = null;
    try {
      const uploaded = await uploadFile(file);
      await this.openDetails(uploaded.id);
      await this.reload();
    } catch (err) {
      this.error = err instanceof Error ? err.message : 'Upload failed';
    } finally {
      input.value = '';
      this.loading = false;
    }
  }

  async openDetails(id: number): Promise<void> {
    this.selectedId = id;
    this.loading = true;
    this.error = null;
    try {
      this.upload = await fetchUploadById(id);
      this.notes = this.upload.notes || '';
    } catch (err) {
      this.error = err instanceof Error ? err.message : 'Failed to load upload';
    } finally {
      this.loading = false;
    }
  }

  get isDirty(): boolean {
    return !!this.upload && (this.upload.notes || '') !== this.notes;
  }

  async save(): Promise<void> {
    if (!this.upload) return;
    this.saving = true;
    this.saveError = null;
    try {
      this.upload = await updateUpload({ ...this.upload, notes: this.notes });
      this.notes = this.upload.notes || '';
    } catch (err) {
      this.saveError = err instanceof Error ? err.message : 'Failed to save upload';
    } finally {
      this.saving = false;
    }
  }

  cancelDetails(): void {
    this.selectedId = null;
    this.upload = null;
    this.saveError = null;
  }
}
