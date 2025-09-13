import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Bot, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

const getCategoryIcon = (category) => {
    switch (category) {
        case "Content & Communication": return "📣";
        case "Pastoral & Ministry": return "🙏";
        case "Planning & Admin": return "📅";
        case "Creative & Media": return "🎨";
        case "Discipleship": return "🌱";
        case "Finance & Legal": return "⚖️";
        case "Finance & Giving": return "💰";
        default: return "🤖";
    }
};

const AgentCard = ({ agent, isFavorite, canInteract, userRole, isEnabled, onSelectAgent, onToggleAgent, onToggleFavorite }) => {
    const handleFavoriteClick = (e) => {
        e.stopPropagation(); 
        onToggleFavorite(agent.name);
    };

    return (
        <Card
            key={agent.name}
            onClick={() => canInteract && onSelectAgent(agent)}
            className={cn(
                "hover:shadow-lg transition-all duration-200 group bg-white relative",
                canInteract ? "cursor-pointer hover:border-blue-500/50" : "opacity-60 bg-slate-50"
            )}
        >
            <CardHeader>
                <div className="flex items-start justify-between">
                    <CardTitle className={cn(
                        "text-base font-semibold text-slate-800 pr-12", // Increased padding right for both switch and star
                        canInteract && "group-hover:text-blue-600"
                    )}>
                        {agent.title || agent.name}
                    </CardTitle>
                    <div className="absolute top-2 right-2 flex items-center gap-1">
                        {userRole === 'church_admin' ? (
                            <Switch
                                checked={isEnabled}
                                onCheckedChange={(checked) => onToggleAgent(agent.name, checked)}
                                onClick={(e) => e.stopPropagation()}
                            />
                        ) : (
                             <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full hover:bg-amber-100"
                                onClick={handleFavoriteClick}
                            >
                                <Star className={cn(
                                    "w-4 h-4 transition-all",
                                    isFavorite ? "text-amber-400 fill-amber-400" : "text-slate-300 group-hover:text-amber-300"
                                )} />
                            </Button>
                        )}
                    </div>
                </div>
                <CardDescription className="text-xs text-slate-500 pt-1 h-10">
                    {agent.description}
                </CardDescription>
            </CardHeader>
        </Card>
    );
};


export default function AgentList({ agents, onSelectAgent, favorites, onToggleFavorite, enabledAgents, onToggleAgent, userRole }) {
    
    const favoriteAgents = agents.filter(agent => (favorites || []).includes(agent.name));
    const otherAgents = agents.filter(agent => !(favorites || []).includes(agent.name));

    const groupedAgents = otherAgents.reduce((acc, agent) => {
        const category = agent.category || "General";
        (acc[category] = acc[category] || []).push(agent);
        return acc;
    }, {});

    const orderedCategories = [
        "Content & Communication",
        "Pastoral & Ministry",
        "Planning & Admin",
        "Creative & Media",
        "Discipleship",
        "Finance & Giving",
        "Finance & Legal",
        "General"
    ].filter(category => groupedAgents[category]);
    
    return (
        <div className="space-y-8">
            {favoriteAgents.length > 0 && (
                 <div>
                    <h2 className="text-xl font-bold text-slate-700 mb-4 flex items-center gap-2">
                       <Star className="w-6 h-6 text-amber-400 fill-amber-400"/> Favorites
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {favoriteAgents.map(agent => {
                            const isEnabled = (enabledAgents || []).includes(agent.name);
                            const canInteract = userRole === 'church_admin' || isEnabled;
                            return (
                                <AgentCard
                                    key={`fav-${agent.name}`}
                                    agent={agent}
                                    isFavorite={true}
                                    canInteract={canInteract}
                                    userRole={userRole}
                                    isEnabled={isEnabled}
                                    onSelectAgent={onSelectAgent}
                                    onToggleAgent={onToggleAgent}
                                    onToggleFavorite={onToggleFavorite}
                                />
                            );
                        })}
                    </div>
                </div>
            )}

            {orderedCategories.map(category => (
                <div key={category}>
                    <h2 className="text-xl font-bold text-slate-700 mb-4 flex items-center gap-2">
                       <span className="text-2xl">{getCategoryIcon(category)}</span> {category}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {groupedAgents[category].map(agent => {
                            const isEnabled = (enabledAgents || []).includes(agent.name);
                            const canInteract = userRole === 'church_admin' || isEnabled;
                            return (
                                <AgentCard
                                    key={agent.name}
                                    agent={agent}
                                    isFavorite={false}
                                    canInteract={canInteract}
                                    userRole={userRole}
                                    isEnabled={isEnabled}
                                    onSelectAgent={onSelectAgent}
                                    onToggleAgent={onToggleAgent}
                                    onToggleFavorite={onToggleFavorite}
                                />
                            );
                        })}
                    </div>
                </div>
            ))}

             {agents.length === 0 && (
                <div className="text-center py-16">
                    <Bot className="mx-auto w-16 h-16 text-slate-300" />
                    <h3 className="mt-4 text-lg font-medium text-slate-700">
                        No Agents Found
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                        There are no AI agents available for this account.
                    </p>
                </div>
            )}
        </div>
    );
}