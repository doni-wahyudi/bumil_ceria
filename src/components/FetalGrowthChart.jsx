import { useMemo, useState } from 'react';
import { Baby, Plus, Info } from 'lucide-react';
import { FETAL_GROWTH_DATA } from '../data/fetalGrowthData';
import './FetalGrowthChart.css';

/**
 * Interactive Fetal Estimated Weight (TBJ / EFW) Percentile Corridor Chart (Weeks 12-40)
 * Plots clinical P10-P90 envelope + P50 median curve against logged USG measurements.
 */
export default function FetalGrowthChart({ usgRecords = [], projectionPoints = [], currentWeek = 20, onOpenAddUsg }) {
  const [selectedPoint, setSelectedPoint] = useState(null);

  const efwRecords = useMemo(() => {
    return usgRecords
      .filter((r) => r.efw && !Number.isNaN(parseFloat(r.efw)) && parseInt(r.week, 10) >= 12)
      .map((r) => ({
        id: r.id,
        week: Math.min(40, Math.max(12, parseInt(r.week, 10))),
        efw: parseFloat(r.efw),
        date: r.date,
        djj: r.djj,
      }))
      .sort((a, b) => a.week - b.week);
  }, [usgRecords]);

  const corridorData = useMemo(() => {
    return FETAL_GROWTH_DATA.filter((d) => d.week >= 12).map((d) => ({
      week: d.week,
      p50: Math.round(d.weightGrams),
      p10: Math.round(d.weightGrams * 0.82),
      p90: Math.round(d.weightGrams * 1.18),
    }));
  }, []);

  const maxRecorded = efwRecords.reduce((m, r) => Math.max(m, r.efw), 0);
  const maxProjected = projectionPoints.reduce((m, r) => Math.max(m, r.efw || 0), 0);
  const maxY = Math.max(4200, Math.ceil((Math.max(maxRecorded, maxProjected) + 300) / 500) * 500);
  const minWeek = 12;
  const maxWeek = 40;

  const viewBoxW = 540;
  const viewBoxH = 260;
  const padL = 48;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const chartW = viewBoxW - padL - padR;
  const chartH = viewBoxH - padT - padB;

  const toX = (wk) => padL + ((Math.max(minWeek, Math.min(maxWeek, wk)) - minWeek) / (maxWeek - minWeek)) * chartW;
  const toY = (g) => padT + chartH - (Math.max(0, Math.min(maxY, g)) / maxY) * chartH;

  const { areaPath, p50Path } = useMemo(() => {
    const scaleX = (wk) => padL + ((Math.max(minWeek, Math.min(maxWeek, wk)) - minWeek) / (maxWeek - minWeek)) * chartW;
    const scaleY = (g) => padT + chartH - (Math.max(0, Math.min(maxY, g)) / maxY) * chartH;
    const upperPts = [];
    const lowerPts = [];
    const medianPts = [];

    corridorData.forEach((pt) => {
      const x = scaleX(pt.week);
      upperPts.push(`${x.toFixed(1)},${scaleY(pt.p90).toFixed(1)}`);
      lowerPts.push(`${x.toFixed(1)},${scaleY(pt.p10).toFixed(1)}`);
      medianPts.push(`${x.toFixed(1)},${scaleY(pt.p50).toFixed(1)}`);
    });

    return {
      areaPath: `M ${upperPts.join(' L ')} L ${[...lowerPts].reverse().join(' L ')} Z`,
      p50Path: `M ${medianPts.join(' L ')}`,
    };
  }, [corridorData, maxY, chartW, chartH]);

  const recordedLine = useMemo(() => {
    if (efwRecords.length < 2) return '';
    const scaleX = (wk) => padL + ((Math.max(minWeek, Math.min(maxWeek, wk)) - minWeek) / (maxWeek - minWeek)) * chartW;
    const scaleY = (g) => padT + chartH - (Math.max(0, Math.min(maxY, g)) / maxY) * chartH;
    return efwRecords.map((p) => `${scaleX(p.week).toFixed(1)},${scaleY(p.efw).toFixed(1)}`).join(' ');
  }, [efwRecords, maxY, chartW, chartH]);

  const projectionLine = useMemo(() => {
    if (!projectionPoints || projectionPoints.length < 2) return '';
    const scaleX = (wk) => padL + ((Math.max(minWeek, Math.min(maxWeek, wk)) - minWeek) / (maxWeek - minWeek)) * chartW;
    const scaleY = (g) => padT + chartH - (Math.max(0, Math.min(maxY, g)) / maxY) * chartH;
    return projectionPoints.map((p) => `${scaleX(p.week).toFixed(1)},${scaleY(p.efw).toFixed(1)}`).join(' ');
  }, [projectionPoints, maxY, chartW, chartH]);

  const latestPoint = efwRecords.length > 0 ? efwRecords[efwRecords.length - 1] : null;
  const activePoint = selectedPoint || latestPoint;

  const evaluateEFW = (point) => {
    if (!point) return null;
    const ref = corridorData.find((d) => d.week === point.week);
    if (!ref) return null;
    if (point.efw < ref.p10) {
      return {
        status: 'Sedikit Mungil (< P10)',
        tone: 'warning',
        advice: `Taksiran berat si Kecil (${point.efw} g) sedikit di bawah rata-rata Mg ${point.week} (${ref.p10}-${ref.p90} g). Tetap tenang ya Ma, yuk diskusikan tambahan protein harian dan pantauan plasenta bersama Sp.OG agar beratnya makin naik.`,
      };
    }
    if (point.efw > ref.p90) {
      return {
        status: 'Tumbuh Subur (> P90)',
        tone: 'accent',
        advice: `Si Kecil tumbuh cukup subur (${point.efw} g) dibanding rata-rata Mg ${point.week} (${ref.p10}-${ref.p90} g). Tetap santai ya Ma, yuk jaga pola makan seimbang dan pantau gula darah ringan bersama dokter.`,
      };
    }
    return {
      status: 'Ideal (P10-P90)',
      tone: 'success',
      advice: `Alhamdulillah! Taksiran berat si Kecil (${point.efw} g) tumbuh harmonis dan sehat di dalam rentang ideal minggu ke-${point.week} (${ref.p10}-${ref.p90} g).`,
    };
  };

  const activeEval = evaluateEFW(activePoint);
  const yTicks = [0, 1000, 2000, 3000, 4000].filter((t) => t <= maxY);
  const xTicks = [12, 16, 20, 24, 28, 32, 36, 40];

  return (
    <section className="fgc-card card" aria-label="Grafik pertumbuhan berat janin (TBJ)">
      <div className="fgc-header">
        <div className="fgc-title-wrap">
          <div className="fgc-icon" aria-hidden="true">
            <Baby size={18} />
          </div>
          <div>
            <h2 className="fgc-title">Kurva Taksiran Berat Janin (TBJ)</h2>
            <span className="fgc-subtitle">Standar persentil P10-P90 (Minggu 12-40)</span>
          </div>
        </div>
        {activeEval && (
          <span className={`badge badge-${activeEval.tone}`}>{activeEval.status}</span>
        )}
      </div>

      {efwRecords.length === 0 ? (
        <div className="fgc-empty">
          <p>
            Belum ada catatan angka <strong>TBJ / EFW (gram)</strong> dari hasil USG. Yuk masukkan taksiran berat si Kecil sepulang kontrol agar tumbuh kembangnya terlihat indah di kurva ini.
          </p>
          {onOpenAddUsg && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenAddUsg}>
              <Plus size={15} aria-hidden="true" />
              <span>Catat TBJ dari USG</span>
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="fgc-svg-wrap">
            <svg
              viewBox={`0 0 ${viewBoxW} ${viewBoxH}`}
              className="fgc-svg"
              role="img"
              aria-label="Grafik garis pertumbuhan taksiran berat janin terhadap kurva standar persentil 10 sampai 90"
            >
              {/* Horizontal Y Grid Lines */}
              {yTicks.map((tick) => {
                const y = toY(tick);
                return (
                  <g key={tick}>
                    <line x1={padL} y1={y} x2={viewBoxW - padR} y2={y} className="fgc-grid" />
                    <text x={padL - 6} y={y + 3.5} textAnchor="end" className="fgc-axis-text tabular-nums">
                      {tick === 0 ? '0' : `${tick / 1000}kg`}
                    </text>
                  </g>
                );
              })}

              {/* X Week Grid Labels */}
              {xTicks.map((wk) => {
                const x = toX(wk);
                return (
                  <g key={wk}>
                    <line x1={x} y1={padT} x2={x} y2={padT + chartH} className="fgc-grid fgc-grid--v" />
                    <text x={x} y={padT + chartH + 18} textAnchor="middle" className="fgc-axis-text tabular-nums">
                      Mg {wk}
                    </text>
                  </g>
                );
              })}

              {/* Current Pregnancy Week Marker */}
              {currentWeek >= 12 && currentWeek <= 40 && (
                <line
                  x1={toX(currentWeek)}
                  y1={padT}
                  x2={toX(currentWeek)}
                  y2={padT + chartH}
                  className="fgc-current-week-line"
                />
              )}

              {/* P10-P90 Shaded Corridor & P50 Dashed Median */}
              <path d={areaPath} className="fgc-corridor-fill" />
              <path d={p50Path} className="fgc-p50-line" />

              {/* Recorded TBJ Line & Interactive Points */}
              {recordedLine && (
                <polyline points={recordedLine} fill="none" className="fgc-recorded-line" />
              )}

              {/* Conditional Projection Trajectory to Week 40 */}
              {projectionLine && (
                <polyline points={projectionLine} fill="none" className="fgc-projection-line" />
              )}

              {efwRecords.map((pt) => {
                const cx = toX(pt.week);
                const cy = toY(pt.efw);
                const isSelected = activePoint?.id === pt.id;
                return (
                  <g key={pt.id}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 7 : 5}
                      className={`fgc-point ${isSelected ? 'fgc-point--active' : ''}`}
                      onClick={() => setSelectedPoint(pt)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Minggu ${pt.week}: TBJ ${pt.efw} gram`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedPoint(pt);
                        }
                      }}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="fgc-legend">
            <span className="fgc-legend-item">
              <span className="fgc-swatch fgc-swatch--corridor" aria-hidden="true" />
              Rentang Normal (P10-P90)
            </span>
            <span className="fgc-legend-item">
              <span className="fgc-swatch fgc-swatch--p50" aria-hidden="true" />
              Rata-rata (P50)
            </span>
            <span className="fgc-legend-item">
              <span className="fgc-swatch fgc-swatch--recorded" aria-hidden="true" />
              Hasil USG Mama
            </span>
            {projectionLine && (
              <span className="fgc-legend-item">
                <span className="fgc-swatch fgc-swatch--projection" aria-hidden="true" />
                Proyeksi (Mg 40)
              </span>
            )}
          </div>

          {activePoint && activeEval && (
            <div className="fgc-insight">
              <Info size={15} className="fgc-insight-icon" aria-hidden="true" />
              <p className="tabular-nums">
                <strong>Minggu {activePoint.week} ({activePoint.efw} g):</strong> {activeEval.advice}
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
