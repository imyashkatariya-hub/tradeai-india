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
  'hs-code-classifier': '/icons/3d/hs-code.png',
  'duty-calculator': '/icons/3d/duty-calc.png',
  'document-checker': '/icons/3d/doc-checker.png',
  'landed-cost-calculator': '/icons/3d/landed-cost.png',
  'buyer-finder': '/icons/3d/buyer-finder.png',
  'sanctions-checker': '/icons/3d/sanctions.png',
  'freight-predictor': '/icons/3d/freight.png',
  'packaging-compliance': '/icons/3d/packaging.png',
  'trade-intelligence': '/icons/3d/trade-intel.png',
  'trade-finance': '/icons/3d/trade-finance.png',
  'trade-intelligence-pro': '/icons/3d/trade-intel-pro.png',
  'smart-doc-processor': '/icons/3d/smart-doc.png',
  'icegate-dgft': '/icons/3d/icegate.png',
  'compliance-dashboard': '/icons/3d/compliance.png',
  'supply-chain': '/icons/3d/supply-chain.png',
  'document-generator': '/icons/3d/doc-generator.png',
  'fta-finder': '/icons/3d/fta-finder.png',
  'customs-assistant': '/icons/3d/customs.png',
  'shipment-search': '/icons/3d/trade-intel-pro.png',
};

export default function ToolDetailClient({ slug }: { slug: string }) {
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const IconComponent = iconMap[tool.icon] || Search;
  const icon3dSrc = tool3dIcons[slug] || '/icons/3d/hs-code.png';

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
