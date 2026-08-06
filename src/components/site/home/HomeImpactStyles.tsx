export function HomeImpactStyles() {
  return (
    <style suppressHydrationWarning>{`
        .impact-section .impact-card {
            background: #121624 !important;
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 24px !important;
            transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1), box-shadow 0.4s ease, border-color 0.4s ease;
        }
        .impact-section .impact-card:hover {
            transform: translateY(-8px);
            border-color: rgba(59, 150, 255, 0.4);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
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
            color: rgba(255, 255, 255, 0.7) !important;
        }
        .impact-section .impact-grid {
            row-gap: 1.5rem;
        }
        .impact-section .impact-inline-link {
            color: #3B96FF;
            font-weight: 700;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            transition: gap 0.25s ease;
        }
        .impact-section .impact-inline-link:hover { gap: 10px; color: #60a5fa; }
    `}</style>
  )
}
