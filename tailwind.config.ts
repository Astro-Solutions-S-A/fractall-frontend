import type { Config } from 'tailwindcss';

// Tokens definidos en docs/frontend-disenno.md — no modificar aquí sin
// actualizar ese documento primero; es la fuente de verdad del sistema
// de diseño, este archivo solo lo traduce a Tailwind.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      spacing: {
        // Padding lateral máximo en pantallas angostas (sección 5.1)
        lateral: '1.2rem',
      },
      colors: {
        // Base neutra — papel cálido (sección 2.1)
        papel: '#F5F1E8',
        lino: '#FBF9F4',
        arena: '#E2D9C7',
        tinta: '#2B2620',
        grafito: '#6B6255',

        // Acento de marca (sección 2.2)
        cosecha: '#B9862F',
        musgo: '#3F6656',

        // Estados fiscales — paleta independiente de la de marca (sección 2.3)
        // Nunca reutilizar estos valores para elementos de marca/CTA.
        estado: {
          aceptado: '#3A7D5C',
          rechazado: '#B54A3F',
          pendiente: '#C99A3E',
          errorComunicacion: '#6B7280',
        },

        // shadcn/ui — mapeadas a nuestros tokens vía CSS variables (app/globals.css)
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
        popover: { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
        primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
        secondary: { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
        muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
        accent: { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
        destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--destructive-foreground))' },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
      fontFamily: {
        display: ['var(--font-bricolage)', 'sans-serif'],
        sans: ['var(--font-karla)', 'sans-serif'],
        mono: ['var(--font-ibm-plex-mono)', 'monospace'],
      },
      fontSize: {
        // Escala 1.25x, base 16px (sección 3)
        xs: '0.64rem',
        sm: '0.8rem',
        base: '1rem',
        lg: '1.25rem',
        xl: '1.5625rem',
        '2xl': '1.953rem',
        '3xl': '2.441rem',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        sello: '9999px', // usado por el badge de estado, sección 4
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
