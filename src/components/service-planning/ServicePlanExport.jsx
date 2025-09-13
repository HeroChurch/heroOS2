import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { 
  FileText, 
  Download, 
  Printer, 
  Mail, 
  Copy,
  Calendar,
  Users,
  Music,
  Clock
} from 'lucide-react';
import { format } from 'date-fns';

export default function ServicePlanExport({ servicePlan, teamMembers, onClose }) {
  const [exportOptions, setExportOptions] = useState({
    includeFlowElements: true,
    includeTeamAssignments: true,
    includeSongs: true,
    includeNotes: true,
    includeTiming: true
  });

  const getTeamMemberName = (memberId) => {
    const member = teamMembers.find(m => m.id === memberId || m.user_id === memberId);
    return member?.name || 'Unassigned';
  };

  const generatePrintableHTML = () => {
    const { flow_elements = [], team_assignments = {}, songs = [] } = servicePlan;
    
    let html = `
      <html>
        <head>
          <title>${servicePlan.title} - Service Plan</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
            .section { margin-bottom: 30px; }
            .section h2 { color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
            .flow-element { display: flex; justify-content: space-between; align-items: center; 
                          padding: 10px; border-left: 4px solid #3B82F6; margin-bottom: 10px; background: #f8f9fa; }
            .element-title { font-weight: bold; }
            .element-meta { font-size: 0.9em; color: #666; }
            .team-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .team-role { margin-bottom: 10px; }
            .role-name { font-weight: bold; color: #333; }
            .assigned-person { color: #666; margin-left: 10px; }
            .song-item { padding: 8px; border-bottom: 1px solid #eee; }
            .print-only { display: block; }
            @media screen { .print-only { display: none; } }
            @media print { 
              body { margin: 0; } 
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${servicePlan.title}</h1>
            <p><strong>Date:</strong> ${format(new Date(servicePlan.service_date), 'PPPP p')}</p>
            <p><strong>Type:</strong> ${servicePlan.service_type.replace('_', ' ')} | 
               <strong>Campus:</strong> ${servicePlan.campus || 'Main Campus'} | 
               <strong>Duration:</strong> ${servicePlan.estimated_duration || 90} minutes</p>
            ${servicePlan.description ? `<p><em>${servicePlan.description}</em></p>` : ''}
          </div>
    `;

    if (exportOptions.includeFlowElements && flow_elements.length > 0) {
      html += `
        <div class="section">
          <h2>Service Flow</h2>
      `;
      flow_elements.forEach(element => {
        html += `
          <div class="flow-element">
            <div>
              <div class="element-title">${element.title}</div>
              ${element.description ? `<div class="element-meta">${element.description}</div>` : ''}
              ${exportOptions.includeNotes && element.notes ? `<div class="element-meta"><strong>Notes:</strong> ${element.notes}</div>` : ''}
            </div>
            <div class="element-meta">
              ${exportOptions.includeTiming && element.duration ? `${element.duration}m` : ''}
              ${element.assigned_team?.length > 0 ? ` • ${element.assigned_team.map(id => getTeamMemberName(id)).join(', ')}` : ''}
            </div>
          </div>
        `;
      });
      html += `</div>`;
    }

    if (exportOptions.includeTeamAssignments && Object.keys(team_assignments).length > 0) {
      html += `
        <div class="section">
          <h2>Team Assignments</h2>
          <div class="team-grid">
      `;
      
      const roleLabels = {
        worship_leader: 'Worship Leader',
        speaker: 'Speaker/Pastor',
        host: 'Host/MC',
        technical_director: 'Technical Director',
        musicians: 'Musicians',
        vocalists: 'Vocalists',
        production_team: 'Production Team',
        ushers: 'Ushers'
      };

      Object.entries(team_assignments).forEach(([role, assignment]) => {
        if (assignment) {
          html += `<div class="team-role">`;
          html += `<div class="role-name">${roleLabels[role] || role}:</div>`;
          if (Array.isArray(assignment)) {
            html += `<div class="assigned-person">${assignment.map(id => getTeamMemberName(id)).join(', ')}</div>`;
          } else {
            html += `<div class="assigned-person">${getTeamMemberName(assignment)}</div>`;
          }
          html += `</div>`;
        }
      });
      html += `</div></div>`;
    }

    if (exportOptions.includeSongs && songs.length > 0) {
      html += `
        <div class="section">
          <h2>Songs</h2>
      `;
      songs.forEach(song => {
        html += `
          <div class="song-item">
            <strong>${song.title}</strong>
            ${song.artist ? ` - ${song.artist}` : ''}
            ${song.key ? ` (Key: ${song.key})` : ''}
            <div class="element-meta">Position: ${song.position.replace('_', ' ')}</div>
          </div>
        `;
      });
      html += `</div>`;
    }

    html += `
          <div class="print-only section">
            <p><em>Generated on ${format(new Date(), 'PPP')} from VisitPro Service Planning</em></p>
          </div>
        </body>
      </html>
    `;

    return html;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(generatePrintableHTML());
    printWindow.document.close();
    printWindow.print();
  };

  const handleDownloadPDF = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(generatePrintableHTML());
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  const handleCopyText = () => {
    const textContent = `
${servicePlan.title}
Date: ${format(new Date(servicePlan.service_date), 'PPPP p')}
Type: ${servicePlan.service_type.replace('_', ' ')}
Campus: ${servicePlan.campus || 'Main Campus'}
Duration: ${servicePlan.estimated_duration || 90} minutes

${servicePlan.flow_elements?.map((element, index) => 
  `${index + 1}. ${element.title} (${element.duration}m)${element.description ? '\n   ' + element.description : ''}`
).join('\n')}

Team Assignments:
${Object.entries(servicePlan.team_assignments || {}).map(([role, assignment]) => 
  `${role.replace('_', ' ')}: ${Array.isArray(assignment) ? assignment.map(id => getTeamMemberName(id)).join(', ') : getTeamMemberName(assignment)}`
).join('\n')}
    `;
    
    navigator.clipboard.writeText(textContent.trim());
    alert('Service plan copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Export Options */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Export Options
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="flow-elements"
                checked={exportOptions.includeFlowElements}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, includeFlowElements: checked }))
                }
              />
              <Label htmlFor="flow-elements">Service Flow Elements</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="team-assignments"
                checked={exportOptions.includeTeamAssignments}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, includeTeamAssignments: checked }))
                }
              />
              <Label htmlFor="team-assignments">Team Assignments</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="songs"
                checked={exportOptions.includeSongs}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, includeSongs: checked }))
                }
              />
              <Label htmlFor="songs">Song List</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="timing"
                checked={exportOptions.includeTiming}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, includeTiming: checked }))
                }
              />
              <Label htmlFor="timing">Timing Information</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="notes"
                checked={exportOptions.includeNotes}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, includeNotes: checked }))
                }
              />
              <Label htmlFor="notes">Notes & Instructions</Label>
            </div>
          </CardContent>
        </Card>

        {/* Export Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Export Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={handlePrint} className="w-full gap-2" variant="outline">
              <Printer className="w-4 h-4" />
              Print Service Plan
            </Button>
            
            <Button onClick={handleDownloadPDF} className="w-full gap-2" variant="outline">
              <Download className="w-4 h-4" />
              Download as PDF
            </Button>
            
            <Button onClick={handleCopyText} className="w-full gap-2" variant="outline">
              <Copy className="w-4 h-4" />
              Copy as Text
            </Button>
            
            <Button className="w-full gap-2" variant="outline" disabled>
              <Mail className="w-4 h-4" />
              Email to Team (Coming Soon)
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-white border rounded-lg p-6 max-h-96 overflow-y-auto">
            <div className="text-center border-b pb-4 mb-6">
              <h2 className="text-2xl font-bold">{servicePlan.title}</h2>
              <p className="text-slate-600">
                {format(new Date(servicePlan.service_date), 'PPPP p')}
              </p>
              <div className="flex justify-center gap-4 mt-2 text-sm text-slate-500">
                <span>{servicePlan.service_type.replace('_', ' ')}</span>
                <span>•</span>
                <span>{servicePlan.campus || 'Main Campus'}</span>
                <span>•</span>
                <span>{servicePlan.estimated_duration || 90} minutes</span>
              </div>
            </div>

            {exportOptions.includeFlowElements && servicePlan.flow_elements?.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold mb-3">Service Flow</h3>
                <div className="space-y-2">
                  {servicePlan.flow_elements.map((element, index) => (
                    <div key={element.id} className="flex justify-between items-center py-2 border-l-4 border-blue-500 pl-3 bg-slate-50">
                      <div>
                        <div className="font-medium">{element.title}</div>
                        {element.description && (
                          <div className="text-sm text-slate-600">{element.description}</div>
                        )}
                      </div>
                      <div className="text-sm text-slate-500">
                        {exportOptions.includeTiming && element.duration && `${element.duration}m`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {exportOptions.includeTeamAssignments && servicePlan.team_assignments && (
              <div className="mb-6">
                <h3 className="font-semibold mb-3">Team Assignments</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  {Object.entries(servicePlan.team_assignments).map(([role, assignment]) => (
                    assignment && (
                      <div key={role}>
                        <span className="font-medium">{role.replace('_', ' ')}:</span>{' '}
                        <span className="text-slate-600">
                          {Array.isArray(assignment) 
                            ? assignment.map(id => getTeamMemberName(id)).join(', ')
                            : getTeamMemberName(assignment)
                          }
                        </span>
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
        <Button onClick={handlePrint}>
          Export Now
        </Button>
      </div>
    </div>
  );
}