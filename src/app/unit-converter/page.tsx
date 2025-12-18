'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Ruler } from 'lucide-react';

const conversions = {
  length: {
    name: 'Panjang',
    units: {
      meter: { name: 'Meter', factor: 1 },
      kilometer: { name: 'Kilometer', factor: 0.001 },
      centimeter: { name: 'Centimeter', factor: 100 },
      millimeter: { name: 'Millimeter', factor: 1000 },
      inch: { name: 'Inch', factor: 39.3701 },
      foot: { name: 'Foot', factor: 3.28084 },
      yard: { name: 'Yard', factor: 1.09361 },
      mile: { name: 'Mile', factor: 0.000621371 },
    },
  },
  weight: {
    name: 'Berat',
    units: {
      kilogram: { name: 'Kilogram', factor: 1 },
      gram: { name: 'Gram', factor: 1000 },
      pound: { name: 'Pound', factor: 2.20462 },
      ounce: { name: 'Ounce', factor: 35.274 },
      ton: { name: 'Ton', factor: 0.001 },
    },
  },
  temperature: {
    name: 'Suhu',
    units: {
      celsius: { name: 'Celsius', factor: 1, offset: 0 },
      fahrenheit: { name: 'Fahrenheit', factor: 9 / 5, offset: 32 },
      kelvin: { name: 'Kelvin', factor: 1, offset: 273.15 },
    },
  },
  volume: {
    name: 'Volume',
    units: {
      liter: { name: 'Liter', factor: 1 },
      milliliter: { name: 'Milliliter', factor: 1000 },
      gallon: { name: 'Gallon (US)', factor: 0.264172 },
      quart: { name: 'Quart (US)', factor: 1.05669 },
      pint: { name: 'Pint (US)', factor: 2.11338 },
      cup: { name: 'Cup (US)', factor: 4.22675 },
    },
  },
  time: {
    name: 'Waktu',
    units: {
      second: { name: 'Detik', factor: 1 },
      minute: { name: 'Menit', factor: 1 / 60 },
      hour: { name: 'Jam', factor: 1 / 3600 },
      day: { name: 'Hari', factor: 1 / 86400 },
      week: { name: 'Minggu', factor: 1 / 604800 },
      month: { name: 'Bulan', factor: 1 / 2592000 },
      year: { name: 'Tahun', factor: 1 / 31536000 },
    },
  },
};

export default function UnitConverterPage() {
  const [category, setCategory] = useState<keyof typeof conversions>('length');
  const [fromUnit, setFromUnit] = useState<string>('');
  const [toUnit, setToUnit] = useState<string>('');
  const [value, setValue] = useState<string>('');

  const currentCategory = conversions[category];
  const unitKeys = Object.keys(currentCategory.units);

  // Set default units when category changes
  if (!fromUnit && unitKeys.length > 0) {
    setFromUnit(unitKeys[0]);
  }
  if (!toUnit && unitKeys.length > 1) {
    setToUnit(unitKeys[1]);
  }

  const convert = () => {
    if (!value || !fromUnit || !toUnit || fromUnit === toUnit) return '';

    const numValue = parseFloat(value);
    if (isNaN(numValue)) return '';

    const fromUnitData = currentCategory.units[fromUnit as keyof typeof currentCategory.units];
    const toUnitData = currentCategory.units[toUnit as keyof typeof currentCategory.units];

    if (category === 'temperature') {
      // Special handling for temperature
      const fromFactor = fromUnitData.factor as number;
      const fromOffset = fromUnitData.offset as number;
      const toFactor = toUnitData.factor as number;
      const toOffset = toUnitData.offset as number;

      // Convert to base (Celsius)
      let baseValue = (numValue - fromOffset) / fromFactor;
      // Convert from base to target
      let result = baseValue * toFactor + toOffset;
      return result.toFixed(2);
    } else {
      // Standard conversion
      const fromFactor = fromUnitData.factor as number;
      const toFactor = toUnitData.factor as number;
      const result = (numValue / fromFactor) * toFactor;
      return result.toFixed(6).replace(/\.?0+$/, '');
    }
  };

  const result = convert();

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Ruler className="h-8 w-8" />
            Unit Converter
          </h1>
          <p className="text-muted-foreground">
            Konversi berbagai satuan dengan mudah dan akurat
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Pilih Kategori</CardTitle>
            <CardDescription>Pilih jenis konversi yang ingin Anda lakukan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-6">
              {Object.keys(conversions).map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCategory(cat as keyof typeof conversions);
                    setFromUnit('');
                    setToUnit('');
                    setValue('');
                  }}
                  className={`p-3 rounded-lg border transition-all ${
                    category === cat
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'border-muted hover:border-primary/50'
                  }`}
                >
                  {conversions[cat as keyof typeof conversions].name}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div>
                <Label>Dari</Label>
                <div className="flex gap-4 items-end">
                  <div className="flex-1">
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={value}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '' || /^-?\d*\.?\d*$/.test(val)) {
                          setValue(val);
                        }
                      }}
                      placeholder="Masukkan nilai"
                      className="text-lg"
                    />
                  </div>
                  <div className="w-48">
                    <Select
                      value={fromUnit}
                      onChange={(e) => setFromUnit(e.target.value)}
                    >
                      {unitKeys.map((key) => (
                        <option key={key} value={key}>
                          {currentCategory.units[key as keyof typeof currentCategory.units].name}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
              </div>

              <div className="text-center text-2xl font-bold">=</div>

              <div>
                <Label>Ke</Label>
                <div className="flex gap-4 items-end">
                  <div className="flex-1">
                    <Input
                      value={result}
                      readOnly
                      placeholder="Hasil konversi"
                      className="text-lg bg-muted"
                    />
                  </div>
                  <div className="w-48">
                    <Select
                      value={toUnit}
                      onChange={(e) => setToUnit(e.target.value)}
                    >
                      {unitKeys.map((key) => (
                        <option key={key} value={key}>
                          {currentCategory.units[key as keyof typeof currentCategory.units].name}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

