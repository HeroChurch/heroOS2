import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { UploadFile, ExtractDataFromUploadedFile } from '@/api/integrations';
import { Visit } from '@/api/entities';
import { Upload, FileDown, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

const visitSchema = {
  type: "object",
  properties: {
    visitors: {
      type: "array",
      items: {
        type: "object",
        properties: {
          visitor_name: { type: "string" },
          visitor_email: { type: "string" },
          visitor_phone: { type: "string" },
          visit_date: { type: "string", description: "Format as YYYY-MM-DD" },
          service_time: { type: "string" },
          campus: { type: "string" },
          notes: { type: "string" }
        },
        required: ["visitor_name", "visitor_email", "visit_date"]
      }
    }
  }
};

export default function VisitorImporter({ clientId, onSuccess }) {
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [importedCount, setImportedCount] = useState(0);

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
    setStatusMessage('');
    setError('');
    setImportedCount(0);
  };

  const handleDownloadTemplate = () => {
    const headers = "visitor_name,visitor_email,visitor_phone,visit_date,service_time,campus,notes";
    const exampleRow1 = "John Smith,john.smith@example.com,555-123-4567,2024-08-15,10:00 AM,Main Campus,First time visitor";
    const exampleRow2 = "Jane Doe,jane.doe@example.com,,2024-08-15,10:00 AM,Main Campus,Interested in volunteering";
    const csvContent = `data:text/csv;charset=utf-8,${headers}\n${exampleRow1}\n${exampleRow2}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "visitor_import_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = async () => {
    if (!file || !clientId) {
      setError("Please select a file and ensure a client is selected.");
      return;
    }

    setIsLoading(true);
    setStatusMessage('Uploading file...');
    setError('');
    setImportedCount(0);

    try {
      const { file_url } = await UploadFile({ file });
      setStatusMessage('File uploaded. Extracting data...');

      const extractionResult = await ExtractDataFromUploadedFile({
        file_url: file_url,
        json_schema: visitSchema,
      });

      if (extractionResult.status !== 'success' || !extractionResult.output.visitors) {
        throw new Error(extractionResult.details || "Failed to extract valid data. Please check your CSV format.");
      }

      const visitorsToCreate = extractionResult.output.visitors.map(visitor => ({
        ...visitor,
        client_id: clientId,
        status: 'completed', // Assume imported visits are completed
        source: 'manual', // Imported is a form of manual entry
        visit_date: visitor.visit_date ? format(new Date(visitor.visit_date), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
        service_time: visitor.service_time || 'N/A',
        campus: visitor.campus || 'N/A'
      }));

      if (visitorsToCreate.length === 0) {
        throw new Error("No valid visitor records found in the file.");
      }

      setStatusMessage(`Found ${visitorsToCreate.length} records. Importing...`);
      await Visit.bulkCreate(visitorsToCreate);
      
      setImportedCount(visitorsToCreate.length);
      setStatusMessage('Import successful!');
      onSuccess();
    } catch (err) {
      console.error("Import failed:", err);
      setError(err.message || 'An unknown error occurred during import.');
      setStatusMessage('');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 pt-4">
      <div>
        <h4 className="font-medium text-slate-800 mb-2">1. Download Template (Recommended)</h4>
        <p className="text-sm text-slate-600 mb-3">
          To ensure your data is imported correctly, download our CSV template and format your data accordingly.
        </p>
        <Button variant="outline" onClick={handleDownloadTemplate} className="gap-2 w-full">
          <FileDown className="w-4 h-4" />
          Download CSV Template
        </Button>
      </div>

      <div>
        <h4 className="font-medium text-slate-800 mb-2">2. Upload Your CSV File</h4>
        <div className="space-y-2">
          <Label htmlFor="csv-file-upload">CSV File</Label>
          <Input id="csv-file-upload" type="file" accept=".csv" onChange={handleFileChange} />
        </div>
      </div>

      <Button onClick={handleImport} disabled={!file || isLoading} className="w-full gap-2">
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Upload className="w-4 h-4" />
        )}
        {isLoading ? statusMessage : 'Import Visitors'}
      </Button>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Import Failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {importedCount > 0 && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertTitle>Success!</AlertTitle>
          <AlertDescription>
            Successfully imported {importedCount} visitor records.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}