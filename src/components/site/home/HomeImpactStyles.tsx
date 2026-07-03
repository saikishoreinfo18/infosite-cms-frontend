export function HomeImpactStyles() {
  return (
    <style>{`
        .impact-section .impact-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 1.5rem !important;
            transition: transform 0.4s ease, border-color 0.3s ease, box-shadow 0.3s ease;
        }
        .impact-section .impact-card:hover {
            transform: translateY(-4px);
            border-color: rgba(78, 143, 255, 0.35);
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
        }
        .impact-section .impact-pill-outline {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            color: #e2e8f0;
            border-radius: 999px;
            padding: 4px 14px;
            font-size: 0.78rem;
            font-weight: 600;
            letter-spacing: 0.5px;
            background: rgba(255, 255, 255, 0.03);
        }
        .impact-section .impact-metric {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            color: #3B96FF;
            font-weight: 700;
            font-size: 0.85rem;
        }
        .impact-section .text-white-50 {
            color: rgba(255, 255, 255, 0.9) !important;
        }
        .impact-section .impact-grid {
            row-gap: 1.5rem;
        }
        @media (min-width: 992px) {
            .impact-section .impact-grid {
                display: flex;
                align-items: stretch;
                flex-wrap: nowrap;
                column-gap: 0;
            }
            .impact-section .impact-col-left {
                flex: 0 0 50%;
                max-width: 50%;
            }
            .impact-section .impact-col-right {
                flex: 0 0 50%;
                max-width: 50%;
            }
        }
        .impact-section .impact-inline-link {
            color: #60a5fa;
            font-weight: 700;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            transition: gap 0.25s ease;
        }
        .impact-section .impact-inline-link:hover { gap: 10px; color: #93c5fd; }
    `}</style>
  )
}
