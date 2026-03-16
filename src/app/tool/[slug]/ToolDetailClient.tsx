'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import ToolDetailLayout from '@/components/ToolDetailLayout';
import { getToolBySlug } from '@/lib/tool-details';
import {
  Search, Calculator, FileCheck, DollarSign, Users, Ship,
  Package, ShieldAlert, TrendingUp, Landmark,
  CheckCircle, Target, Clock, Globe, Zap, BarChart3,
  FileText, Shield, AlertTriangle, Award, BookOpen,
  Database, Eye, Filter, Hash, Layers, List, Lock,
  MapPin, Percent, Scale, Star, Tag, Truck, Wallet
} from 'lucide-react';
import { notFound } from 'next/navigation';

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Search, Calculator, FileCheck, DollarSign, Users, Ship,
  Package, ShieldAlert, TrendingUp, Landmark,
  CheckCircle, Target, Clock, Globe, Zap, BarChart3,
  FileText, Shield, AlertTriangle, Award, BookOpen,
  Database, Eye, Filter, Hash, Layers, List, Lock,
  MapPin, Percent, Scale, Star, Tag, Truck, Wallet,
};

export default function ToolDetailClient({ slug }: { slug: string }) {
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const IconComponent = iconMap[tool.icon] || Search;

  const featureIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {};
  tool.features.forEach((f) => {
    featureIcons[f.icon] = iconMap[f.icon] || CheckCircle;
  });

  return (
    <PublicPageLayout title="" subtitle="">
      <ToolDetailLayout tool={tool} IconComponent={IconComponent} featureIcons={featureIcons} />
    </PublicPageLayout>
  );
}
