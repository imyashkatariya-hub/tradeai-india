'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';
import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { AlertTriangle, Check, X, Pencil, RefreshCw, Download, ChevronDown } from 'lucide-react';

// ════════════════════════════════════════════════════════════════
// Editable Document Result Footer
// ════════════════════════════════════════════════════════════════

// Known HS code prefixes mapped to product categories for validation
const HS_PRODUCT_HINTS: Record<string, string[]> = {
  '1006': ['rice', 'basmati', 'grain'],
  '0902': ['tea', 'green tea', 'black tea'],
  '6105': ['shirt', 'knit', 'polo', 'cotton shirt'],
  '6109': ['t-shirt', 'singlet', 'vest'],
  '0904': ['pepper', 'chilli', 'capsicum'],
  '0908': ['nutmeg', 'cardamom', 'mace'],
  '0910': ['ginger', 'turmeric', 'saffron', 'cumin'],
  '7323': ['steel', 'iron', 'utensil', 'kitchenware'],
  '8541': ['led', 'diode', 'panel', 'semiconductor'],
  '8471': ['computer', 'laptop', 'processor'],
  '8517': ['phone', 'telephone', 'smartphone'],
  '6203': ['trouser', 'shorts', 'pant'],
  '6204': ['dress', 'skirt', 'suit'],
  '3004': ['medicine', 'pharma', 'drug', 'tablet'],
  '2710': ['petroleum', 'oil', 'diesel', 'fuel'],
  '7108': ['gold', 'jewellery'],
  '7113': ['jewellery', 'gold', 'silver', 'ornament'],
  '8703': ['car', 'vehicle', 'automobile'],
  '8708': ['auto parts', 'car parts', 'vehicle parts'],
  '4407': ['wood', 'timber', 'lumber'],
  '5208': ['cotton fabric', 'cotton woven'],
  '5209': ['cotton fabric', 'cotton woven'],
};

interface EditableField {
  id: string;
  label: string;
  value: string;
  originalValue: string;
  isFillIn: boolean;
  type: 'text' | 'hs-code' | 'unit-price' | 'quantity' | 'total-value';
  lineIndex: number;
}

function classifyFieldType(label: string): EditableField['type'] {
  const l = label.toLowerCase();
  if (l.includes('hs code') || l.includes('hs-code') || l.includes('tariff')) return 'hs-code';
  if (l.includes('unit price') || l.includes('rate') || l.includes('price per')) return 'unit-price';
  if (l.includes('quantity') || l.includes('qty') || l.includes('units') || l.includes('weight') || l.includes('no. of')) return 'quantity';
  if (l.includes('total value') || l.includes('total amount') || l.includes('invoice value') || l.includes('fob value') || l.includes('cif value')) return 'total-value';
  return 'text';
}

function parseEditableFields(result: string): EditableField[] {
  const fields: EditableField[] = [];
  const lines = result.split('\n');

  lines.forEach((line, lineIndex) => {
    // Match patterns like "**Label:** Value" or "| Label | Value |" or "Label: Value"
    const patterns = [
      /\*\*(.+?)\*\*[:\s]+(.+)/,
      /^([A-Z][A-Za-z\s/.()]+):\s+(.+)/,
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        const label = match[1].trim();
        const value = match[2].trim();
        // Skip section headers, disclaimers, etc.
        if (label.length > 50 || value.length > 200) continue;
        if (label.toLowerCase().includes('disclaimer') || label.toLowerCase().includes('note')) continue;

        const isFillIn = value.includes('[FILL IN]') || value.includes('[fill in]') || value === '___' || value === '...' || value === 'N/A';

        fields.push({
          id: `field-${lineIndex}-${label.replace(/\s+/g, '-').toLowerCase()}`,
          label,
          value: isFillIn ? '' : value,
          originalValue: value,
          isFillIn,
          type: classifyFieldType(label),
          lineIndex,
        });
        break;
      }
    }

    // Also check table rows: | data | data | data |
    if (line.trim().startsWith('|') && !line.includes('---')) {
      const cells = line.split('|').filter(c => c.trim());
      cells.forEach((cell, ci) => {
        const trimmed = cell.trim();
        if (trimmed.includes('[FILL IN]') || trimmed.includes('[fill in]')) {
          fields.push({
            id: `field-${lineIndex}-cell-${ci}`,
            label: `Table cell (row ${lineIndex + 1}, col ${ci + 1})`,
            value: '',
            originalValue: trimmed,
            isFillIn: true,
            type: 'text',
            lineIndex,
          });
        }
      });
    }
  });

  return fields;
}

function validateHSCode(code: string, productName: string): { valid: boolean; suggestion?: string; message?: string } {
  const cleanCode = code.replace(/[.\s]/g, '');
  if (!/^\d{4,8}$/.test(cleanCode)) {
    return { valid: false, message: 'HS code must be 4-8 digits' };
  }

  const prefix4 = cleanCode.substring(0, 4);
  const hints = HS_PRODUCT_HINTS[prefix4];
  const productLower = productName.toLowerCase();

  if (hints) {
    const matches = hints.some(h => productLower.includes(h));
    if (matches) return { valid: true };
  }

  // Check if any other HS code better matches the product
  for (const [hsPrefix, keywords] of Object.entries(HS_PRODUCT_HINTS)) {
    if (hsPrefix === prefix4) continue;
    const matches = keywords.some(k => productLower.includes(k));
    if (matches) {
      return {
        valid: false,
        suggestion: hsPrefix,
        message: `HS ${prefix4} may not match "${productName}". Suggested: ${hsPrefix} (${keywords[0]})`,
      };
    }
  }

  return { valid: true };
}

function parseNumericValue(val: string): number | null {
  // Extract number from strings like "USD 25 per kg", "500 kg", "$12,500"
  const cleaned = val.replace(/[,$]/g, '').replace(/[A-Za-z/]+/g, ' ').trim();
  const match = cleaned.match(/([\d.]+)/);
  return match ? parseFloat(match[1]) : null;
}

// Inline editable field component
function InlineEdit({
  field,
  onSave,
  productName,
}: {
  field: EditableField;
  onSave: (id: string, newValue: string) => void;
  productName: string;
}) {
  const [editing, setEditing] = useState(false);
  const [tempValue, setTempValue] = useState(field.value);
  const [hsValidation, setHsValidation] = useState<{ valid: boolean; suggestion?: string; message?: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  useEffect(() => {
    setTempValue(field.value);
  }, [field.value]);

  const handleSave = () => {
    onSave(field.id, tempValue);
    setEditing(false);
    setHsValidation(null);
  };

  const handleCancel = () => {
    setTempValue(field.value);
    setEditing(false);
    setHsValidation(null);
  };

  const handleHSChange = (val: string) => {
    setTempValue(val);
    if (val.replace(/[.\s]/g, '').length >= 4) {
      setHsValidation(validateHSCode(val, productName));
    } else {
      setHsValidation(null);
    }
  };

  const applySuggestion = () => {
    if (hsValidation?.suggestion) {
      setTempValue(hsValidation.suggestion);
      setHsValidation({ valid: true });
    }
  };

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className={`group inline-flex items-center gap-1 px-1.5 py-0.5 rounded transition-all text-sm ${
          field.isFillIn && !field.value
            ? 'bg-yellow-100 text-yellow-700 border border-yellow-300 hover:bg-yellow-200 font-medium'
            : 'hover:bg-teal/5 hover:text-teal'
        }`}
        title="Click to edit"
      >
        {field.value || '[FILL IN]'}
        <Pencil size={11} className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400" />
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 flex-wrap">
      <input
        ref={inputRef}
        type="text"
        value={tempValue}
        onChange={(e) =>
          field.type === 'hs-code' ? handleHSChange(e.target.value) : setTempValue(e.target.value)
        }
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSave();
          if (e.key === 'Escape') handleCancel();
        }}
        className={`border rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 w-auto min-w-[120px] ${
          hsValidation && !hsValidation.valid
            ? 'border-red-400 focus:ring-red-300 bg-red-50'
            : 'border-teal/40 focus:ring-teal/30'
        }`}
        style={{ width: `${Math.max(120, tempValue.length * 8 + 32)}px` }}
      />
      <button onClick={handleSave} className="p-1 rounded bg-teal/10 hover:bg-teal/20 text-teal" title="Save">
        <Check size={13} />
      </button>
      <button onClick={handleCancel} className="p-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-500" title="Cancel">
        <X size={13} />
      </button>

      {/* HS Code validation feedback */}
      {field.type === 'hs-code' && hsValidation && !hsValidation.valid && (
        <span className="flex items-center gap-1.5 text-xs text-red-600 bg-red-50 border border-red-200 px-2 py-1 rounded ml-1">
          <AlertTriangle size={12} />
          {hsValidation.message}
          {hsValidation.suggestion && (
            <button
              onClick={applySuggestion}
              className="ml-1 px-2 py-0.5 bg-teal text-white rounded text-[10px] font-semibold hover:bg-teal/90"
            >
              Apply {hsValidation.suggestion}
            </button>
          )}
        </span>
      )}
      {field.type === 'hs-code' && hsValidation?.valid && (
        <span className="text-xs text-green-600 flex items-center gap-1">
          <Check size={12} /> Valid
        </span>
      )}
    </span>
  );
}

// Price conflict resolver
function PriceConflictBanner({
  unitPrice,
  quantity,
  totalValue,
  onResolve,
}: {
  unitPrice: number;
  quantity: number;
  totalValue: number;
  onResolve: (resolution: 'use-calculated' | 'use-total' | 'use-unit-price') => void;
}) {
  const calculated = unitPrice * quantity;
  const diff = Math.abs(calculated - totalValue);
  const pctDiff = ((diff / totalValue) * 100).toFixed(1);

  if (diff < 1) return null; // within rounding tolerance

  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-3 my-3">
      <div className="flex items-start gap-2">
        <AlertTriangle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-red-700">
            Value Conflict Detected ({pctDiff}% difference)
          </p>
          <p className="text-xs text-red-600 mt-1">
            Unit Price ({unitPrice}) x Quantity ({quantity}) = <strong>{calculated.toLocaleString()}</strong>,
            but Total Value is <strong>{totalValue.toLocaleString()}</strong>
          </p>
          <div className="flex flex-wrap gap-2 mt-2.5">
            <button
              onClick={() => onResolve('use-calculated')}
              className="text-xs px-3 py-1.5 bg-white border border-red-200 rounded-lg hover:bg-red-50 text-red-700 font-medium transition-colors"
            >
              Use calculated: {calculated.toLocaleString()}
            </button>
            <button
              onClick={() => onResolve('use-total')}
              className="text-xs px-3 py-1.5 bg-white border border-red-200 rounded-lg hover:bg-red-50 text-red-700 font-medium transition-colors"
            >
              Keep total: {totalValue.toLocaleString()}
            </button>
            <button
              onClick={() => onResolve('use-unit-price')}
              className="text-xs px-3 py-1.5 bg-white border border-red-200 rounded-lg hover:bg-red-50 text-red-700 font-medium transition-colors"
            >
              Adjust unit price to {(totalValue / quantity).toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DocumentResultFooter({ result, formData }: { result: string; formData: Record<string, string> }) {
  const [fields, setFields] = useState<EditableField[]>(() => parseEditableFields(result));
  const [editedResult, setEditedResult] = useState(result);
  const [showAllFields, setShowAllFields] = useState(false);

  // Re-parse when result changes
  useEffect(() => {
    setFields(parseEditableFields(result));
    setEditedResult(result);
  }, [result]);

  const productName = formData.productName || '';

  const fillInCount = useMemo(
    () => fields.filter(f => f.isFillIn && !f.value).length,
    [fields]
  );

  const criticalFillIns = useMemo(
    () => fields.filter(f => f.isFillIn && !f.value && ['hs-code', 'unit-price', 'quantity', 'total-value'].includes(f.type)),
    [fields]
  );

  // Find numeric values for conflict detection
  const unitPriceField = fields.find(f => f.type === 'unit-price' && f.value);
  const quantityField = fields.find(f => f.type === 'quantity' && f.value);
  const totalValueField = fields.find(f => f.type === 'total-value' && f.value);

  const unitPriceNum = unitPriceField ? parseNumericValue(unitPriceField.value) : null;
  const quantityNum = quantityField ? parseNumericValue(quantityField.value) : null;
  const totalValueNum = totalValueField ? parseNumericValue(totalValueField.value) : null;

  const showConflict = unitPriceNum && quantityNum && totalValueNum && Math.abs(unitPriceNum * quantityNum - totalValueNum) > 1;

  const handleFieldSave = useCallback((id: string, newValue: string) => {
    setFields(prev => {
      const updated = prev.map(f => f.id === id ? { ...f, value: newValue } : f);

      // Auto-recalculate total when unit price or quantity changes
      const changedField = updated.find(f => f.id === id);
      if (changedField && (changedField.type === 'unit-price' || changedField.type === 'quantity')) {
        const up = updated.find(f => f.type === 'unit-price');
        const qty = updated.find(f => f.type === 'quantity');
        const total = updated.find(f => f.type === 'total-value');

        if (up && qty && total) {
          const upNum = parseNumericValue(up.value);
          const qtyNum = parseNumericValue(qty.value);
          if (upNum && qtyNum) {
            const newTotal = (upNum * qtyNum).toLocaleString();
            // Preserve currency prefix from original
            const currencyMatch = total.value.match(/^([A-Z]{3}\s*)/);
            const prefix = currencyMatch ? currencyMatch[1] : '';
            return updated.map(f => f.type === 'total-value' ? { ...f, value: `${prefix}${newTotal}` } : f);
          }
        }
      }

      return updated;
    });

    // Update the result text with the new value
    setEditedResult(prev => {
      const field = fields.find(f => f.id === id);
      if (!field) return prev;
      return prev.replace(field.originalValue, newValue || '[FILL IN]');
    });
  }, [fields]);

  const handleConflictResolve = useCallback((resolution: 'use-calculated' | 'use-total' | 'use-unit-price') => {
    if (!unitPriceNum || !quantityNum || !totalValueNum) return;

    setFields(prev => {
      const updated = [...prev];
      if (resolution === 'use-calculated') {
        const totalField = updated.find(f => f.type === 'total-value');
        if (totalField) {
          const currencyMatch = totalField.value.match(/^([A-Z]{3}\s*)/);
          const prefix = currencyMatch ? currencyMatch[1] : '';
          totalField.value = `${prefix}${(unitPriceNum * quantityNum).toLocaleString()}`;
        }
      } else if (resolution === 'use-total') {
        // Keep total, recalc unit price
        const upField = updated.find(f => f.type === 'unit-price');
        if (upField) {
          const currencyMatch = upField.value.match(/^([A-Z]{3}\s*)/);
          const prefix = currencyMatch ? currencyMatch[1] : '';
          upField.value = `${prefix}${(totalValueNum / quantityNum).toFixed(2)}`;
        }
      } else if (resolution === 'use-unit-price') {
        const upField = updated.find(f => f.type === 'unit-price');
        if (upField) {
          const currencyMatch = upField.value.match(/^([A-Z]{3}\s*)/);
          const prefix = currencyMatch ? currencyMatch[1] : '';
          upField.value = `${prefix}${(totalValueNum / quantityNum).toFixed(2)}`;
        }
      }
      return updated;
    });
  }, [unitPriceNum, quantityNum, totalValueNum]);

  const handleEditAndRegenerate = () => {
    // Scroll to top of page to show the form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleFields = showAllFields ? fields : fields.slice(0, 12);
  const hasMore = fields.length > 12;

  if (fields.length === 0) return null;

  return (
    <div className="mt-4 space-y-3">
      {/* Fill-in counter */}
      {fillInCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 flex items-center justify-between">
          <span className="text-sm text-amber-700 font-medium flex items-center gap-2">
            <AlertTriangle size={15} className="text-amber-500" />
            {fillInCount} field{fillInCount > 1 ? 's' : ''} need to be filled
          </span>
          {criticalFillIns.length > 0 && (
            <span className="text-xs text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
              {criticalFillIns.length} critical
            </span>
          )}
        </div>
      )}

      {/* Price conflict banner */}
      {showConflict && unitPriceNum && quantityNum && totalValueNum && (
        <PriceConflictBanner
          unitPrice={unitPriceNum}
          quantity={quantityNum}
          totalValue={totalValueNum}
          onResolve={handleConflictResolve}
        />
      )}

      {/* Editable fields grid */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <Pencil size={14} className="text-teal" />
            Edit Document Fields
          </h3>
          <span className="text-xs text-gray-500">{fields.length} editable fields found</span>
        </div>
        <div className="p-4">
          <div className="space-y-2">
            {visibleFields.map((field) => (
              <div
                key={field.id}
                className={`flex items-start gap-3 py-1.5 px-2 rounded-lg transition-colors ${
                  field.isFillIn && !field.value ? 'bg-yellow-50' : 'hover:bg-gray-50'
                }`}
              >
                <span className="text-xs font-medium text-gray-500 w-40 flex-shrink-0 pt-1 truncate" title={field.label}>
                  {field.label}
                </span>
                <InlineEdit field={field} onSave={handleFieldSave} productName={productName} />
              </div>
            ))}
          </div>
          {hasMore && !showAllFields && (
            <button
              onClick={() => setShowAllFields(true)}
              className="mt-3 text-xs text-teal hover:text-teal/80 flex items-center gap-1 transition-colors"
            >
              Show all {fields.length} fields <ChevronDown size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleEditAndRegenerate}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-teal bg-teal/5 border border-teal/20 rounded-lg hover:bg-teal/10 transition-colors"
        >
          <RefreshCw size={14} />
          Edit &amp; Regenerate
        </button>
        <button
          onClick={() => {
            if (fillInCount > 0) {
              const proceed = window.confirm(
                `There are still ${fillInCount} unfilled field(s). Download anyway?`
              );
              if (!proceed) return;
            }
            // Trigger download via the parent's download mechanism
            const downloadBtn = document.querySelector<HTMLButtonElement>('button[title="Download PDF"]');
            if (downloadBtn) downloadBtn.click();
          }}
          disabled={criticalFillIns.length > 0}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
            criticalFillIns.length > 0
              ? 'text-gray-400 bg-gray-100 border border-gray-200 cursor-not-allowed'
              : 'text-white bg-gradient-to-r from-teal to-teal/90 hover:opacity-90 shadow-sm'
          }`}
          title={criticalFillIns.length > 0 ? 'Fill critical fields before downloading' : 'Download as PDF'}
        >
          <Download size={14} />
          {criticalFillIns.length > 0
            ? `Fill ${criticalFillIns.length} critical field${criticalFillIns.length > 1 ? 's' : ''} first`
            : 'Download PDF'}
        </button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// Page Component
// ════════════════════════════════════════════════════════════════

export default function DocumentGeneratorPage() {
  return (
    <ToolPage
      toolId="document-generator"
      title="Trade Document Generator"
      description="Generate professional export/import documents — Commercial Invoice, Packing List, Shipping Bill, Bill of Entry. AI validates and formats per CBIC rules."
      icon={<Image src="/icons/3d/doc-generator.png" alt="Document Generator" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'docType',
          label: 'Document Type',
          type: 'select',
          placeholder: 'Select document to generate',
          required: true,
          options: [
            { value: 'commercial-invoice', label: 'Commercial Invoice' },
            { value: 'packing-list', label: 'Packing List' },
            { value: 'shipping-bill', label: 'Shipping Bill (Export)' },
            { value: 'bill-of-entry', label: 'Bill of Entry (Import)' },
            { value: 'certificate-of-origin', label: 'Certificate of Origin' },
            { value: 'bill-of-lading', label: 'Bill of Lading Instructions' },
            { value: 'letter-of-credit', label: 'LC Application Draft' },
            { value: 'proforma-invoice', label: 'Proforma Invoice' },
          ],
        },
        {
          name: 'exporterName',
          label: 'Exporter / Seller Company',
          type: 'text',
          placeholder: 'Company name',
          required: true,
        },
        {
          name: 'exporterIEC',
          label: 'IEC Code',
          type: 'text',
          placeholder: 'e.g., 0300012345',
        },
        {
          name: 'exporterGSTIN',
          label: 'GSTIN',
          type: 'text',
          placeholder: 'e.g., 27AABCU9603R1ZM',
        },
        {
          name: 'exporterAddress',
          label: 'Exporter Address',
          type: 'text',
          placeholder: 'Full address including city, state, PIN code',
          required: true,
        },
        {
          name: 'buyerName',
          label: 'Buyer / Importer Company',
          type: 'text',
          placeholder: 'Company name',
          required: true,
        },
        {
          name: 'buyerCountry',
          label: 'Buyer Country',
          type: 'text',
          placeholder: 'e.g., UAE, USA, Germany, Japan',
          required: true,
        },
        {
          name: 'buyerAddress',
          label: 'Buyer Address',
          type: 'text',
          placeholder: 'Full address of the buyer',
        },
        {
          name: 'productName',
          label: 'Product Name',
          type: 'text',
          placeholder: 'e.g., Basmati Rice, Cotton Shirts, Engineering Goods',
          required: true,
        },
        {
          name: 'hsCode',
          label: 'HS Code',
          type: 'text',
          placeholder: 'e.g., 1006.30, 6105.10',
        },
        {
          name: 'quantity',
          label: 'Quantity & Weight',
          type: 'text',
          placeholder: 'e.g., 500 kg, 100 cartons, 2000 pieces',
          required: true,
        },
        {
          name: 'unitPrice',
          label: 'Unit Price',
          type: 'text',
          placeholder: 'e.g., USD 25 per kg, USD 12 per piece',
        },
        {
          name: 'totalValue',
          label: 'Total Value',
          type: 'text',
          placeholder: 'e.g., USD 12,500',
          required: true,
        },
        {
          name: 'incoterms',
          label: 'Incoterms',
          type: 'select',
          options: [
            { value: 'FOB', label: 'FOB (Free on Board)' },
            { value: 'CIF', label: 'CIF (Cost, Insurance & Freight)' },
            { value: 'CFR', label: 'CFR (Cost & Freight)' },
            { value: 'EXW', label: 'EXW (Ex Works)' },
            { value: 'DDP', label: 'DDP (Delivered Duty Paid)' },
            { value: 'DAP', label: 'DAP (Delivered at Place)' },
          ],
        },
        {
          name: 'portLoading',
          label: 'Port of Loading',
          type: 'text',
          placeholder: 'e.g., JNPT Mumbai, Mundra, Chennai',
        },
        {
          name: 'portDischarge',
          label: 'Port of Discharge',
          type: 'text',
          placeholder: 'e.g., Jebel Ali, Los Angeles, Hamburg',
        },
      ]}
      examples={[
        'Commercial Invoice for 500 kg Basmati Rice to Dubai, FOB Mumbai',
        'Packing List for 100 cartons cotton shirts to USA',
        'Shipping Bill for engineering goods export to Germany',
        'Proforma Invoice for spices export to Saudi Arabia',
      ]}
      resultFooter={({ result, formData }) => <DocumentResultFooter result={result} formData={formData} />}
    />
  );
}
