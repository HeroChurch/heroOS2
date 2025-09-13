import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BibleReadingPlan } from '@/api/entities';
import { BibleReadingEnrollment } from '@/api/entities';
import { BibleReadingProgress } from '@/api/entities';
import { Badge } from '@/api/entities';
import { UserBadge } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { BookOpen, Check, ArrowLeft, ArrowRight, Award, Star, UserPlus } from 'lucide-react';
import { format, addDays, parseISO } from 'date-fns';
import Leaderboard from '../components/bible/Leaderboard';

export default function PublicBibleReadingPlanPage() {
    const [searchParams] = useSearchParams();
    const [plan, setPlan] = useState(null);
    const [enrollment, setEnrollment] = useState(null);
    const [progress, setProgress] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [currentDay, setCurrentDay] = useState(1);
    const [allEnrollments, setAllEnrollments] = useState([]);

    const planId = searchParams.get('id');

    useEffect(() => {
        if (planId) {
            const loadPlan = async () => {
                setIsLoading(true);
                try {
                    const loadedPlan = await BibleReadingPlan.get(planId);
                    setPlan(loadedPlan);
                    const enrollmentsData = await BibleReadingEnrollment.filter({ plan_id: planId });
                    setAllEnrollments(enrollmentsData);
                } catch (error) {
                    toast.error("Failed to load reading plan.");
                    console.error(error);
                }
                setIsLoading(false);
            };
            loadPlan();
        }
    }, [planId]);

    const checkExistingEnrollment = async (emailToCheck) => {
        if (!emailToCheck || !plan) return;
        const existing = allEnrollments.find(e => e.member_email === emailToCheck);
        if (existing) {
            setEnrollment(existing);
            const progressData = await BibleReadingProgress.filter({ enrollment_id: existing.id });
            setProgress(progressData);
            setCurrentDay(existing.current_day || 1);
        }
    };

    const handleEnroll = async (e) => {
        e.preventDefault();
        if (!plan || !email || !name) {
            toast.error("Please enter your name and email.");
            return;
        }

        try {
            const newEnrollment = await BibleReadingEnrollment.create({
                plan_id: plan.id,
                member_name: name,
                member_email: email,
                start_date: new Date().toISOString(),
                target_completion_date: addDays(new Date(), plan.duration_days).toISOString(),
                total_points: 0,
            });
            setEnrollment(newEnrollment);
            setAllEnrollments(prev => [...prev, newEnrollment]);
            toast.success("Successfully enrolled!");
        } catch (error) {
            toast.error("Enrollment failed. Please try again.");
            console.error(error);
        }
    };
    
    // ... handleMarkAsComplete logic ...

    const handleMarkAsComplete = async (day) => {
        if (!enrollment) return;

        const isCompleted = progress.some(p => p.day_number === day);
        let updatedEnrollmentData = { ...enrollment };
        let pointsChange = 0;

        try {
            if (isCompleted) {
                // Un-completing a day
                const progressToDelete = progress.find(p => p.day_number === day);
                if (progressToDelete) {
                    await BibleReadingProgress.delete(progressToDelete.id);
                    setProgress(prev => prev.filter(p => p.day_number !== day));
                    pointsChange = -10; // Subtract points
                    updatedEnrollmentData.days_completed = Math.max(0, (updatedEnrollmentData.days_completed || 0) - 1);
                }
            } else {
                // Completing a day
                const newProgress = await BibleReadingProgress.create({
                    enrollment_id: enrollment.id,
                    day_number: day,
                    reading_date: new Date().toISOString(),
                });
                setProgress(prev => [...prev, newProgress]);
                pointsChange = 10; // Add points
                updatedEnrollmentData.days_completed = (updatedEnrollmentData.days_completed || 0) + 1;
            }

            // Update points and completion percentage
            updatedEnrollmentData.total_points = (updatedEnrollmentData.total_points || 0) + pointsChange;
            if (plan.duration_days > 0) {
                 updatedEnrollmentData.completion_percentage = Math.round(((updatedEnrollmentData.days_completed) / plan.duration_days) * 100);
            }

            // Update streak (simplified logic)
            // A more robust streak logic would check for consecutive dates.
            // For now, we increment/decrement streak.
            if (!isCompleted) {
                 updatedEnrollmentData.streak_current = (updatedEnrollmentData.streak_current || 0) + 1;
                 if (updatedEnrollmentData.streak_current > (updatedEnrollmentData.streak_longest || 0)) {
                     updatedEnrollmentData.streak_longest = updatedEnrollmentData.streak_current;
                 }
            } else {
                 // Note: Decrementing streak on un-complete might not be desired.
                 // A real app might just break the streak if a day is missed.
                 // This is a simple implementation.
                 updatedEnrollmentData.streak_current = Math.max(0, (updatedEnrollmentData.streak_current || 0) - 1);
            }
           

            const updatedEnrollment = await BibleReadingEnrollment.update(enrollment.id, {
                total_points: updatedEnrollmentData.total_points,
                days_completed: updatedEnrollmentData.days_completed,
                completion_percentage: updatedEnrollmentData.completion_percentage,
                streak_current: updatedEnrollmentData.streak_current,
                streak_longest: updatedEnrollmentData.streak_longest
            });
            setEnrollment(updatedEnrollment);

            // Update the local list for the leaderboard
            setAllEnrollments(prev => prev.map(e => e.id === updatedEnrollment.id ? updatedEnrollment : e));


        } catch (error) {
            console.error("Failed to update progress", error);
            toast.error("There was an error updating your progress.");
        }
    };


    if (isLoading) {
        return <div className="flex items-center justify-center h-screen">Loading plan...</div>;
    }

    if (!plan) {
        return <div className="flex items-center justify-center h-screen">Plan not found.</div>;
    }

    const currentReading = plan.readings?.find(r => r.day === currentDay);

    return (
        <div className="bg-slate-50 min-h-screen p-4 sm:p-8">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                            <CardDescription>{plan.description}</CardDescription>
                        </CardHeader>
                    </Card>

                    {!enrollment ? (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <UserPlus className="w-5 h-5"/>
                                    Join this Reading Plan
                                </CardTitle>
                                <CardDescription>Enter your name and email to track your progress and join the leaderboard.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleEnroll} className="space-y-4">
                                     <div>
                                        <Label htmlFor="email-check">Already enrolled? Enter your email to load your progress.</Label>
                                        <div className="flex gap-2 mt-1">
                                            <Input
                                                id="email-check"
                                                type="email"
                                                placeholder="your@email.com"
                                                onChange={(e) => checkExistingEnrollment(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <hr/>
                                    <p className="text-sm text-center text-slate-500">Or, sign up now:</p>
                                    <div>
                                        <Label htmlFor="name">Your Name</Label>
                                        <Input id="name" value={name} onChange={e => setName(e.target.value)} required />
                                    </div>
                                    <div>
                                        <Label htmlFor="email">Your Email</Label>
                                        <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                                    </div>
                                    <Button type="submit" className="w-full">Enroll Now</Button>
                                </form>
                            </CardContent>
                        </Card>
                    ) : (
                       <Card>
                            <CardHeader>
                                <div className="flex justify-between items-center">
                                     <CardTitle className="flex items-center gap-2">
                                        <BookOpen className="w-6 h-6 text-blue-600"/>
                                        Today's Reading: Day {currentDay}
                                    </CardTitle>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="icon" onClick={() => setCurrentDay(d => Math.max(1, d - 1))} disabled={currentDay === 1}><ArrowLeft className="w-4 h-4"/></Button>
                                        <Button variant="outline" size="icon" onClick={() => setCurrentDay(d => Math.min(plan.duration_days, d + 1))} disabled={currentDay === plan.duration_days}><ArrowRight className="w-4 h-4"/></Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {currentReading ? (
                                    <div className="space-y-4">
                                        <ul className="space-y-2">
                                            {currentReading.passages.map((p, i) => (
                                                <li key={i} className="text-xl font-serif">{p.reference}</li>
                                            ))}
                                        </ul>
                                        {currentReading.reflection_question && (
                                            <div className="pt-4 border-t">
                                                <p className="font-semibold">Reflection:</p>
                                                <p className="text-slate-700">{currentReading.reflection_question}</p>
                                            </div>
                                        )}
                                        <div className="flex items-center space-x-2 pt-4">
                                            <Checkbox
                                                id={`day-${currentDay}`}
                                                checked={progress.some(p => p.day_number === currentDay)}
                                                onCheckedChange={() => handleMarkAsComplete(currentDay)}
                                            />
                                            <label
                                                htmlFor={`day-${currentDay}`}
                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                            >
                                                Mark as complete
                                            </label>
                                        </div>
                                    </div>
                                ) : (
                                    <p>No reading for this day.</p>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>

                <div className="space-y-6">
                    {enrollment && (
                       <Card>
                           <CardHeader>
                               <CardTitle>Your Progress</CardTitle>
                           </CardHeader>
                           <CardContent className="space-y-2">
                               <p><strong>{enrollment.member_name}</strong></p>
                               <div className="w-full bg-slate-200 rounded-full h-2.5">
                                   <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${enrollment.completion_percentage || 0}%` }}></div>
                               </div>
                               <p className="text-sm text-slate-600">{enrollment.completion_percentage || 0}% Complete</p>
                               <div className="flex justify-between text-sm text-slate-500 pt-2">
                                   <span><Star className="w-4 h-4 inline-block mr-1 text-yellow-500" />{enrollment.total_points || 0} Points</span>
                                   <span>Days Completed: {enrollment.days_completed || 0}/{plan.duration_days}</span>
                               </div>
                           </CardContent>
                       </Card>
                    )}
                    <Leaderboard enrollments={allEnrollments} isLoading={isLoading} />
                </div>
            </div>
        </div>
    );
}