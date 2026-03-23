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

// 3D icon mapping for tool detail pages
const tool3dIcons: Record<string, string> = {
  'hs-code-classifier': '/icons/3d/hscode-search.png',
  'duty-calculator': '/icons/3d/duty-calculator.png',
  'document-checker': '/icons/3d/document-folder.png',
  'landed-cost-calculator': '/icons/3d/exchange-rate.png',
  'buyer-finder': '/icons/3d/buyer-card.png',
  'sanctions-checker': '/icons/3d/compliance-shield.png',
  'freight-predictor': '/icons/3d/globe-network.png',
  'packaging-compliance': '/icons/3d/market-products.png',
  'trade-intelligence': '/icons/3d/data-chart.png',
  'trade-finance': '/icons/3d/pricing-coins.png',
  'trade-intelligence-pro': '/icons/3d/growth-chart.png',
  'smart-doc-processor': '/icons/3d/ai-scan.png',
  'icegate-dgft': '/icons/3d/iec-card.png',
  'compliance-dashboard': '/icons/3d/compliance-monitor.png',
  'supply-chain': '/icons/3d/supply-map.png',
  'document-generator': '/icons/3d/doc-generator.png',
  'fta-finder': '/icons/3d/fta-globe.png',
  'customs-assistant': '/icons/3d/shield-check.png',
};

export default function ToolDetailClient({ slug }: { slug: string }) {
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const IconComponent = iconMap[tool.icon] || Search;
  const icon3dSrc = tool3dIcons[slug] || '/icons/3d/hscode-search.png';

  const featureIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {};
  tool.features.forEach((f) => {
    featureIcons[f.icon] = iconMap[f.icon] || CheckCircle;
  });

  return (
    <PublicPageLayout title="" subtitle="">
      <ToolDetailLayout tool={tool} IconComponent={IconComponent} featureIcons={featureIcons} icon3dSrc={icon3dSrc} />
    </PublicPageLayout>
  );
}
