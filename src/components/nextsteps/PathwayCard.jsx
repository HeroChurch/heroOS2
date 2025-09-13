import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from '@/components/ui/badge';
import { MoreVertical, Edit, Trash2, Route } from 'lucide-react';

export default function PathwayCard({ pathway, onEdit, onDelete }) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-grow">
        <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-md">
                    <Route className="w-5 h-5 text-blue-600" />
                </div>
                <CardTitle className="text-base">{pathway.name}</CardTitle>
            </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}><Edit className="w-4 h-4 mr-2" />Edit</DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive"><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <CardDescription className="pt-2 line-clamp-2">{pathway.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-slate-500">{pathway.steps?.length || 0} steps</p>
      </CardContent>
      <CardFooter>
        <Badge variant={pathway.is_active ? 'default' : 'outline'}>
          {pathway.is_active ? 'Active' : 'Inactive'}
        </Badge>
      </CardFooter>
    </Card>
  );
}