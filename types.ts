import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface AnimationProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}