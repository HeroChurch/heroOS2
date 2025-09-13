
import React, { useState, useRef } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Type,
  Image as ImageIcon,
  Video,
  MapPin,
  Square,
  Trash2,
  Smartphone,
  Monitor,
  Plus,
  Settings,
  Save
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DialogClose } from '@/components/ui/dialog';

const ELEMENT_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  VIDEO: 'video',
  MAP: 'map',
  BUTTON: 'button',
  SPACER: 'spacer'
};

const DEFAULT_ELEMENTS = {
  [ELEMENT_TYPES.TEXT]: {
    type: ELEMENT_TYPES.TEXT,
    content: 'Your text content here...',
    fontSize: '16',
    fontWeight: 'normal',
    textAlign: 'left',
    color: '#333333'
  },
  [ELEMENT_TYPES.IMAGE]: {
    type: ELEMENT_TYPES.IMAGE,
    src: '',
    alt: 'Image',
    width: '100%',
    alignment: 'center'
  },
  [ELEMENT_TYPES.VIDEO]: {
    type: ELEMENT_TYPES.VIDEO,
    embedCode: '',
    width: '100%',
    alignment: 'center'
  },
  [ELEMENT_TYPES.MAP]: {
    type: ELEMENT_TYPES.MAP,
    embedCode: '',
    width: '100%',
    height: '300',
    alignment: 'center'
  },
  [ELEMENT_TYPES.BUTTON]: {
    type: ELEMENT_TYPES.BUTTON,
    text: 'Click Here',
    url: '#',
    backgroundColor: '#3B82F6',
    textColor: '#FFFFFF',
    alignment: 'center'
  },
  [ELEMENT_TYPES.SPACER]: {
    type: ELEMENT_TYPES.SPACER,
    height: '20'
  }
};

const createDefaultElements = () => {
  const baseId = Date.now();
  return [
    { id: `${baseId}_1`, type: 'text', content: 'Hi {{visitor_name}},', fontSize: '16', fontWeight: 'normal', textAlign: 'left', color: '#333333' },
    { id: `${baseId}_2`, type: 'text', content: 'Thank you for planning a visit! We are excited to welcome you. Here are the details for your upcoming visit:', fontSize: '16', fontWeight: 'normal', textAlign: 'left', color: '#333333' },
    { id: `${baseId}_3`, type: 'spacer', height: '20' },
    { id: `${baseId}_4`, type: 'text', content: '<strong>Service:</strong> {{service_name}}<br><strong>Day:</strong> {{day_of_week}}<br><strong>Time:</strong> {{service_time}}<br><strong>Campus:</strong> {{campus}}', fontSize: '16', fontWeight: 'normal', textAlign: 'left', color: '#333333' },
    { id: `${baseId}_5`, type: 'spacer', height: '20' },
    { id: `${baseId}_6`, type: 'text', content: 'If you have any questions, feel free to reply to this email.', fontSize: '16', fontWeight: 'normal', textAlign: 'left', color: '#333333' },
    { id: `${baseId}_7`, type: 'text', content: 'Blessings,<br>The Team at {{church_name}}', fontSize: '16', fontWeight: 'normal', textAlign: 'left', color: '#333333' }
  ];
};

export default function EmailBuilder({ initialContent, onSave, onCancel, disabled = false, isDialog = false }) {
  const [elements, setElements] = useState(
    (initialContent?.elements && initialContent.elements.length > 0)
      ? initialContent.elements
      : createDefaultElements()
  );
  const [selectedElement, setSelectedElement] = useState(null);
  const [viewMode, setViewMode] = useState('desktop'); // desktop or mobile
  const [emailSettings, setEmailSettings] = useState({
    subject: initialContent?.subject || '',
    backgroundColor: '#FFFFFF',
    maxWidth: '600'
  });

  const addElement = (type) => {
    const newElement = {
      id: `element_${Date.now()}`,
      ...DEFAULT_ELEMENTS[type]
    };
    setElements([...elements, newElement]);
  };

  const updateElement = (id, updates) => {
    setElements(elements.map(el => el.id === id ? { ...el, ...updates } : el));
  };

  const deleteElement = (id) => {
    setElements(elements.filter(el => el.id !== id));
    setSelectedElement(null);
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(elements);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setElements(items);
  };

  const generateHTML = () => {
    const elementsHTML = elements.map(el => {
      switch (el.type) {
        case ELEMENT_TYPES.TEXT:
          return `<div style="text-align: ${el.textAlign}; margin: 10px 0;"><p style="font-size: ${el.fontSize}px; font-weight: ${el.fontWeight}; color: ${el.color}; margin: 0;">${el.content}</p></div>`;
        case ELEMENT_TYPES.IMAGE:
          return `<div style="text-align: ${el.alignment}; margin: 10px 0;"><img src="${el.src}" alt="${el.alt}" style="max-width: ${el.width}; height: auto;" /></div>`;
        case ELEMENT_TYPES.VIDEO:
          return `<div style="text-align: ${el.alignment}; margin: 10px 0;">${el.embedCode}</div>`;
        case ELEMENT_TYPES.MAP:
          return `<div style="text-align: ${el.alignment}; margin: 10px 0;">${el.embedCode}</div>`;
        case ELEMENT_TYPES.BUTTON:
          return `<div style="text-align: ${el.alignment}; margin: 20px 0;"><a href="${el.url}" style="display: inline-block; background-color: ${el.backgroundColor}; color: ${el.textColor}; padding: 12px 24px; text-decoration: none; border-radius: 4px;">${el.text}</a></div>`;
        case ELEMENT_TYPES.SPACER:
          return `<div style="height: ${el.height}px;"></div>`;
        default:
          return '';
      }
    }).join('');

    return `
      <div style="max-width: ${emailSettings.maxWidth}px; margin: 0 auto; background-color: ${emailSettings.backgroundColor}; padding: 20px;">
        ${elementsHTML}
      </div>
    `;
  };

  const handleSave = () => {
    const emailData = {
      subject: emailSettings.subject,
      body: generateHTML(),
      elements, // Pass the elements structure back
      emailSettings
    };
    onSave(emailData);
  };

  return (
    <div className={`flex h-full max-h-screen ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      {/* Sidebar - Element Library */}
      <div className="w-64 border-r bg-slate-50 p-4 overflow-y-auto">
        <h3 className="font-semibold mb-4">Add Elements</h3>
        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={() => addElement(ELEMENT_TYPES.TEXT)}
          >
            <Type className="w-4 h-4" />
            Text Block
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={() => addElement(ELEMENT_TYPES.IMAGE)}
          >
            <ImageIcon className="w-4 h-4" />
            Image
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={() => addElement(ELEMENT_TYPES.VIDEO)}
          >
            <Video className="w-4 h-4" />
            Video
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={() => addElement(ELEMENT_TYPES.MAP)}
          >
            <MapPin className="w-4 h-4" />
            Map
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={() => addElement(ELEMENT_TYPES.BUTTON)}
          >
            <Square className="w-4 h-4" />
            Button
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={() => addElement(ELEMENT_TYPES.SPACER)}
          >
            <Plus className="w-4 h-4" />
            Spacer
          </Button>
        </div>
      </div>

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col bg-slate-100">
        {/* Top Bar */}
        <div className="border-b p-4 bg-white flex-shrink-0">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Input
                placeholder="Email subject..."
                value={emailSettings.subject}
                onChange={(e) => setEmailSettings(prev => ({...prev, subject: e.target.value}))}
                className="w-64"
              />
              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'desktop' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('desktop')}
                >
                  <Monitor className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === 'mobile' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('mobile')}
                >
                  <Smartphone className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex gap-2">
                {isDialog ? (
                    <>
                        <DialogClose asChild>
                            <Button variant="outline" onClick={onCancel}>Cancel</Button>
                        </DialogClose>
                        <DialogClose asChild>
                            <Button onClick={handleSave} className="gap-2"><Save className="w-4 h-4"/> Save & Close</Button>
                        </DialogClose>
                    </>
                ) : (
                    <>
                        <Button variant="outline" onClick={onCancel}>Cancel</Button>
                        <Button onClick={handleSave}>Save Email</Button>
                    </>
                )}
            </div>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 p-4 overflow-y-auto">
          <div className={`mx-auto bg-white shadow-lg ${viewMode === 'mobile' ? 'max-w-xs' : 'max-w-2xl'}`}>
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="email-canvas">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="min-h-96 p-4"
                    style={{ backgroundColor: emailSettings.backgroundColor }}
                  >
                    {elements.map((element, index) => (
                      <EmailElement
                        key={element.id}
                        element={element}
                        index={index}
                        isSelected={selectedElement?.id === element.id}
                        onSelect={() => setSelectedElement(element)}
                        onDelete={() => deleteElement(element.id)}
                      />
                    ))}
                    {provided.placeholder}
                    {elements.length === 0 && (
                      <div className="text-center text-slate-400 py-20">
                        <Type className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Drag elements from the sidebar to start building your email</p>
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
        </div>
      </div>

      {/* Properties Panel */}
      {selectedElement && (
        <div className="w-80 border-l bg-white p-4 overflow-y-auto">
          <ElementProperties
            element={selectedElement}
            onUpdate={(updates) => updateElement(selectedElement.id, updates)}
          />
        </div>
      )}
    </div>
  );
}

// Element component for the canvas
function EmailElement({ element, index, isSelected, onSelect, onDelete }) {
  return (
    <Draggable draggableId={element.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`relative group mb-2 ${isSelected ? 'ring-2 ring-blue-500' : ''} ${snapshot.isDragging ? 'opacity-75' : ''}`}
          onClick={onSelect}
        >
          <ElementRenderer element={element} />
          {isSelected && (
            <Button
              size="sm"
              variant="destructive"
              className="absolute -top-2 -right-2 w-6 h-6 p-0 opacity-0 group-hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          )}
        </div>
      )}
    </Draggable>
  );
}

// Element renderer
function ElementRenderer({ element }) {
  switch (element.type) {
    case ELEMENT_TYPES.TEXT:
      return (
        <div style={{ textAlign: element.textAlign }}>
          <p
            style={{
              fontSize: `${element.fontSize}px`,
              fontWeight: element.fontWeight,
              color: element.color,
              margin: 0
            }}
            // Use dangerouslySetInnerHTML to render HTML content
            dangerouslySetInnerHTML={{ __html: element.content }}
          />
        </div>
      );
    case ELEMENT_TYPES.IMAGE:
      return (
        <div style={{ textAlign: element.alignment }}>
          {element.src ? (
            <img
              src={element.src}
              alt={element.alt}
              style={{ maxWidth: element.width, height: 'auto' }}
            />
          ) : (
            <div className="bg-slate-200 p-8 text-center text-slate-500">
              <ImageIcon className="w-8 h-8 mx-auto mb-2" />
              <p>Click to add image URL</p>
            </div>
          )}
        </div>
      );
    case ELEMENT_TYPES.BUTTON:
      return (
        <div style={{ textAlign: element.alignment }}>
          <a
            href={element.url}
            style={{
              display: 'inline-block',
              backgroundColor: element.backgroundColor,
              color: element.textColor,
              padding: '12px 24px',
              textDecoration: 'none',
              borderRadius: '4px'
            }}
          >
            {element.text}
          </a>
        </div>
      );
    case ELEMENT_TYPES.VIDEO:
      return (
        <div style={{ textAlign: element.alignment }}>
          {element.embedCode ? (
            <div dangerouslySetInnerHTML={{ __html: element.embedCode }} />
          ) : (
            <div className="bg-slate-200 p-8 text-center text-slate-500">
              <Video className="w-8 h-8 mx-auto mb-2" />
              <p>Paste YouTube embed code</p>
            </div>
          )}
        </div>
      );
    case ELEMENT_TYPES.MAP:
      return (
        <div style={{ textAlign: element.alignment }}>
          {element.embedCode ? (
            <div dangerouslySetInnerHTML={{ __html: element.embedCode }} />
          ) : (
            <div className="bg-slate-200 p-8 text-center text-slate-500">
              <MapPin className="w-8 h-8 mx-auto mb-2" />
              <p>Paste Google Maps embed code</p>
            </div>
          )}
        </div>
      );
    case ELEMENT_TYPES.SPACER:
      return <div style={{ height: `${element.height}px`, backgroundColor: 'transparent' }} />;
    default:
      return null;
  }
}

// Properties panel for selected element
function ElementProperties({ element, onUpdate }) {
  switch (element.type) {
    case ELEMENT_TYPES.TEXT:
      return (
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Type className="w-4 h-4" />
            Text Properties
          </h3>
          <div>
            <Label>Content</Label>
            <Textarea
              value={element.content}
              onChange={(e) => onUpdate({ content: e.target.value })}
              rows={3}
            />
          </div>
          <div>
            <Label>Font Size</Label>
            <Select value={element.fontSize} onValueChange={(value) => onUpdate({ fontSize: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="12">12px</SelectItem>
                <SelectItem value="14">14px</SelectItem>
                <SelectItem value="16">16px</SelectItem>
                <SelectItem value="18">18px</SelectItem>
                <SelectItem value="20">20px</SelectItem>
                <SelectItem value="24">24px</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Alignment</Label>
            <Select value={element.textAlign} onValueChange={(value) => onUpdate({ textAlign: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="left">Left</SelectItem>
                <SelectItem value="center">Center</SelectItem>
                <SelectItem value="right">Right</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Color</Label>
            <Input
              type="color"
              value={element.color}
              onChange={(e) => onUpdate({ color: e.target.value })}
            />
          </div>
        </div>
      );
    case ELEMENT_TYPES.IMAGE:
      return (
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <ImageIcon className="w-4 h-4" />
            Image Properties
          </h3>
          <div>
            <Label>Image URL</Label>
            <Input
              value={element.src}
              onChange={(e) => onUpdate({ src: e.target.value })}
              placeholder="https://..."
            />
          </div>
          <div>
            <Label>Alt Text</Label>
            <Input
              value={element.alt}
              onChange={(e) => onUpdate({ alt: e.target.value })}
            />
          </div>
          <div>
            <Label>Width</Label>
            <Select value={element.width} onValueChange={(value) => onUpdate({ width: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="50%">50%</SelectItem>
                <SelectItem value="75%">75%</SelectItem>
                <SelectItem value="100%">100%</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Alignment</Label>
            <Select value={element.alignment} onValueChange={(value) => onUpdate({ alignment: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="left">Left</SelectItem>
                <SelectItem value="center">Center</SelectItem>
                <SelectItem value="right">Right</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );
    case ELEMENT_TYPES.BUTTON:
      return (
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Square className="w-4 h-4" />
            Button Properties
          </h3>
          <div>
            <Label>Button Text</Label>
            <Input
              value={element.text}
              onChange={(e) => onUpdate({ text: e.target.value })}
            />
          </div>
          <div>
            <Label>Link URL</Label>
            <Input
              value={element.url}
              onChange={(e) => onUpdate({ url: e.target.value })}
              placeholder="https://..."
            />
          </div>
          <div>
            <Label>Background Color</Label>
            <Input
              type="color"
              value={element.backgroundColor}
              onChange={(e) => onUpdate({ backgroundColor: e.target.value })}
            />
          </div>
          <div>
            <Label>Text Color</Label>
            <Input
              type="color"
              value={element.textColor}
              onChange={(e) => onUpdate({ textColor: e.target.value })}
            />
          </div>
          <div>
            <Label>Alignment</Label>
            <Select value={element.alignment} onValueChange={(value) => onUpdate({ alignment: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="left">Left</SelectItem>
                <SelectItem value="center">Center</SelectItem>
                <SelectItem value="right">Right</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );
    case ELEMENT_TYPES.VIDEO:
      return (
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Video className="w-4 h-4" />
            Video Properties
          </h3>
          <div>
            <Label>YouTube Embed Code</Label>
            <Textarea
              value={element.embedCode}
              onChange={(e) => onUpdate({ embedCode: e.target.value })}
              placeholder="<iframe src='...'></iframe>"
              rows={3}
            />
          </div>
        </div>
      );
    case ELEMENT_TYPES.MAP:
      return (
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Map Properties
          </h3>
          <div>
            <Label>Google Maps Embed Code</Label>
            <Textarea
              value={element.embedCode}
              onChange={(e) => onUpdate({ embedCode: e.target.value })}
              placeholder="<iframe src='...'></iframe>"
              rows={3}
            />
          </div>
        </div>
      );
    case ELEMENT_TYPES.SPACER:
      return (
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Spacer Properties
          </h3>
          <div>
            <Label>Height (px)</Label>
            <Input
              type="number"
              value={element.height}
              onChange={(e) => onUpdate({ height: e.target.value })}
            />
          </div>
        </div>
      );
    default:
      return null;
  }
}
