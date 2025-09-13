import React, { useState } from 'react';
import CampRegistrationForm from '../components/camps/CampRegistrationForm';

export default function CampRegistrationDemo() {
  // Sample camp data for demonstration
  const sampleCamp = {
    id: 'demo-camp',
    name: 'Summer Youth Retreat 2024',
    type: 'summer_camp',
    description: 'Join us for an incredible week of worship, adventure, and spiritual growth at beautiful Pine Lake Camp. This retreat is designed for high school students to deepen their faith and build lasting friendships.',
    start_date: '2024-07-15T14:00:00Z',
    end_date: '2024-07-22T11:00:00Z',
    location: 'Pine Lake Christian Camp, Colorado',
    cost: 350,
    target_audience: 'High School Students (Grades 9-12)',
    registration_deadline: '2024-06-01T23:59:59Z',
    is_active: true
  };

  const handleSubmit = async (registrationData) => {
    console.log('Registration submitted:', registrationData);
    alert('Registration submitted successfully! (This is just a demo)');
  };

  const handleCancel = () => {
    alert('Registration cancelled');
  };

  return (
    <CampRegistrationForm
      camp={sampleCamp}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  );
}