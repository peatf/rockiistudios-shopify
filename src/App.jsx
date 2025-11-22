import React, { useEffect, useState } from 'react';
import { X, Plus, ArrowRight, Circle, Menu } from 'lucide-react';
import { AnimatePresence, motion } from "framer-motion";
import RockiiBuilder from './RockiiBuilder';
import {
  defaultImages as IMAGES,
  defaultProducts as PRODUCTS,
  defaultWorkshops as WORKSHOPS,
  defaultNavLinks as NAV_LINKS,
} from './config/defaults';

const NoiseOverlay = () => (
  <div className="fixed inset-0 w-full h-full pointer-events-none z-[9999] opacity-[0.06] mix-blend-overlay">
    <svg width="100%" height="100%">
      <filter id="noise">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#noise)" />
    </svg>
  </div>
);

const GridLines = () => (
  <div className="fixed inset-0 w-full h-full pointer-events-none z-0 flex justify-between px-4 md:px-12">
    <div className="h-full w-px bg-[#2B2B2B] opacity-[0.03]"></div>
    <div className="hidden md:block h-full w-px bg-[#2B2B2B] opacity-[0.03]"></div>
    <div className="hidden md:block h-full w-px bg-[#2B2B2B] opacity-[0.03]"></div>
    <div className="h-full w-px bg-[#2B2B2B] opacity-[0.03]"></div>
  </div>
);

const SectionHeader = ({ title, subtitle, count }) => (
  <div className="flex items-end justify-between border-b border-[#2B2B2B] pb-4 mb-8 md:mb-16 pt-8">
    <div className="flex flex-col gap-2">
      <span className="font-mono text-xs uppercase tracking-widest text-[#2B2B2B]/60">{subtitle}</span>
      <h2 className="font-serif text-4xl md:text-6xl text-[#2B2B2B] leading-[0.9]">{title}</h2>
    </div>
    {count && <span className="font-mono text-xs border border-[#2B2B2B] px-2 py-1 rounded-full">{count}</span>}
  </div>
);

export default function App() {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [viewMode, setViewMode] = useState('grid');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const changeSection = (section) => {
    setActiveSection(section);
    setIsMobileMenuOpen(false);
  };

  const addToCart = (product) => {
    setCart((prev) => [...prev, product]);
    setIsCartOpen(true);
    if (activeSection === 'builder') changeSection('home');
  };

  const removeFromCart = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const handleBuilderAdd = (payload) => {
    const item = {
      id: payload?.productId || 'custom',
      name: 'Custom Composition',
      desc: payload?.metadata?.description,
      price: payload?.price || 0,
      color: '#D4AF37',
      payload,
    };
    addToCart(item);
  };

  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash && ['home', 'journal', 'workshops'].includes(hash)) {
      setActiveSection(hash);
    }
  }, []);

  useEffect(() => {
    window.location.hash = activeSection;
  }, [activeSection]);

  return (
    <div className="min-h-screen bg-[#F2F0E9] text-[#2B2B2B] selection:bg-[#2B2B2B] selection:text-[#F2F0E9] font-sans relative overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sono:wght@200..800&family=Xanh+Mono:ital@0;1&display=swap');

        .font-serif { font-family: 'Xanh Mono', monospace; }
        .font-mono { font-family: 'Sono', monospace; }
        .font-sans { font-family: 'Sono', sans-serif; }

        /* Safari/Mac font smoothing */
        body {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
        }

        /* Custom Scrollbar */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2B2B2B; }

        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <NoiseOverlay />

      {activeSection !== 'builder' && <GridLines />}

      <nav className="fixed top-0 w-full z-40 border-b border-[#2B2B2B] bg-[#F2F0E9]/90 backdrop-blur-md relative">
        <div className="relative h-14 md:h-16 w-full">
            <div className="absolute top-0 left-0 h-full flex items-center pl-4 md:pl-0">
                <div className="h-full border-r border-[#2B2B2B] flex items-center px-4 md:px-8">
                    <div className="hidden md:flex gap-8">
                        {NAV_LINKS.map((item) => (
                            <button
                                key={item.key}
                                onClick={() => changeSection(item.target)}
                                className={`font-mono text-[11px] uppercase tracking-widest hover:underline decoration-1 underline-offset-4 ${activeSection === item.target ? 'underline' : ''}`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <button
                        className="md:hidden flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest hover:underline decoration-1 underline-offset-4"
                        onClick={() => setIsMobileMenuOpen((open) => !open)}
                        aria-expanded={isMobileMenuOpen}
                        aria-label="Toggle navigation"
                    >
                        <Menu size={16} />
                        Menu
                    </button>
                </div>
            </div>

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <button
                    className="pointer-events-auto hover:opacity-50 transition-opacity duration-300"
                    onClick={() => changeSection('home')}
                >
                    <img
                        src={IMAGES.logo}
                        alt="Rockii Studios"
                        className="h-12 md:h-12 w-auto object-contain brightness-0"
                    />
                </button>
            </div>

            <div className="absolute top-0 right-0 h-full flex items-center pr-6 md:pr-0">
                <div className="h-full border-l border-[#2B2B2B] flex items-center px-8">
                    <button
                        onClick={() => {
                            setIsCartOpen(true);
                            setIsMobileMenuOpen(false);
                        }}
                        className="flex items-center gap-3 hover:bg-[#2B2B2B] hover:text-[#F2F0E9] transition-colors h-full px-4 -mx-4"
                    >
                        <span className="font-mono text-[11px] uppercase tracking-widest hidden md:inline">Cart</span>
                        <span className="font-mono text-[11px] border border-current rounded-full w-6 h-6 flex items-center justify-center">
                            {cart.length}
                        </span>
                    </button>
                </div>
            </div>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-[#2B2B2B] bg-[#F2F0E9]"
            >
              <div className="flex flex-col">
                {NAV_LINKS.map((item) => (
                  <button
                    key={item.key}
                    onClick={() => changeSection(item.target)}
                    className={`flex items-center justify-between px-4 py-4 border-b border-[#2B2B2B]/20 font-mono text-xs uppercase tracking-widest ${activeSection === item.target ? 'bg-[#EBEAE4]' : ''}`}
                  >
                    {item.label}
                    {activeSection === item.target && <Circle size={10} fill="#2B2B2B" strokeWidth={0} />}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="max-w-6xl mx-auto px-4 md:px-12 pt-24 pb-16">
        {activeSection === 'home' && (
          <div className="space-y-16 animate-in slide-in-from-bottom-4 duration-700">
            <header className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                    <p className="font-mono text-xs uppercase tracking-[0.4em] text-[#2B2B2B]/60">Los Angeles, CA</p>
                    <h1 className="font-serif text-5xl md:text-7xl leading-[0.9]">
                        Objects made with the patience of stone, the memory of metal, and the light of the sun.
                    </h1>
                    <div className="space-y-3 text-[#2B2B2B]/70 font-mono text-xs leading-relaxed">
                        <p>Rockii Studios is a jewelry workshop led by Raquel Navarro. Each piece is handcrafted using 925 silver clay, gold-filled chains, and a rotating library of naturally-occuring stones and hand-made beads.</p>
                        <p>Join our workshops in Silver Lake, CA or design your own Rockii Beads composition below.</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={() => changeSection('builder')}
                            className="px-5 py-3 bg-[#2B2B2B] text-[#F2F0E9] font-mono text-[11px] uppercase tracking-[0.3em] hover:tracking-[0.4em] transition-all duration-300"
                        >
                            Build a Composition
                        </button>
                        <button
                            onClick={() => changeSection('workshops')}
                            className="px-5 py-3 border border-[#2B2B2B] font-mono text-[11px] uppercase tracking-[0.3em] hover:bg-[#2B2B2B] hover:text-[#F2F0E9] transition-colors"
                        >
                            Workshop Calendar
                        </button>
                    </div>
                </div>

                <div className="relative">
                    <div className="absolute -top-10 -left-10 w-24 h-24 rounded-full bg-[#D4AF37] opacity-20"></div>
                    <div className="aspect-[3/4] bg-[#E5E7E6] relative overflow-hidden border border-[#2B2B2B] shadow-2xl">
                        <div className="absolute inset-4 border border-[#2B2B2B]/20"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-48 h-48 rounded-full bg-[#F2F0E9] shadow-inner flex items-center justify-center">
                                <div className="w-32 h-32 rounded-full bg-[#2B2B2B]" />
                            </div>
                        </div>
                        <div className="absolute bottom-6 right-6 font-mono text-[10px] bg-[#F2F0E9] px-2 py-1 border border-[#2B2B2B]">Fig. 002 / Rockii Beads</div>
                    </div>
                </div>
            </header>

            <SectionHeader title="Object Archive" subtitle="Collection 03" count={PRODUCTS.length} />

            <div className="flex justify-between items-center mb-6">
                <div className="flex gap-2 font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`px-3 py-1 border ${viewMode === 'grid' ? 'border-[#2B2B2B] bg-[#F8F7F2]' : 'border-transparent'}`}
                    >
                        Grid View
                    </button>
                    <button
                        onClick={() => setViewMode('list')}
                        className={`px-3 py-1 border ${viewMode === 'list' ? 'border-[#2B2B2B] bg-[#F8F7F2]' : 'border-transparent'}`}
                    >
                        List View
                    </button>
                </div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">Los Angeles / Silver Lake</div>
            </div>

            {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {PRODUCTS.map((product) => (
                        <div key={product.id} className="relative border border-[#2B2B2B]/20 bg-white shadow-sm overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                            <div className="aspect-square bg-gradient-to-br from-[#F8F7F2] to-[#E5E7E6] relative overflow-hidden">
                                <img src={product.image} alt={product.name} className="w-full h-full object-contain p-8 mix-blend-multiply group-hover:scale-105 transition-transform duration-500" />
                                {product.isCustomizable && (
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#2B2B2B]/50 to-transparent flex items-end p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div>
                                            <p className="font-mono text-[10px] uppercase text-[#F2F0E9]/80">Custom Builder</p>
                                            <h3 className="font-serif text-3xl text-white">Rockii Beads</h3>
                                        </div>
                                    </div>
                                )}
                                {product.color && (
                                    <div className="absolute -left-8 -top-8 w-24 h-24 rounded-full opacity-20" style={{ backgroundColor: product.color }}></div>
                                )}
                            </div>

                            <div className="p-6 space-y-3">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <h3 className="font-serif text-2xl">{product.name}</h3>
                                        <p className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">{product.type}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-serif text-xl">${product.price.toFixed(2)}</p>
                                        <p className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">{product.material}</p>
                                    </div>
                                </div>

                                <p className="text-sm text-[#2B2B2B]/70 font-mono leading-relaxed">{product.desc}</p>

                                <div className="flex justify-between items-center pt-2">
                                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-[#2B2B2B]/60">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: product.color }}></div>
                                        <span>{product.ref}</span>
                                    </div>
                                    <button
                                        onClick={() => product.isCustomizable ? changeSection('builder') : addToCart(product)}
                                        className="px-4 py-2 border border-[#2B2B2B] font-mono text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-[#2B2B2B] hover:text-[#F2F0E9] transition-colors"
                                    >
                                        {product.isCustomizable ? 'Configure' : 'Add'}
                                        {product.isCustomizable ? <ArrowRight size={14} /> : <Plus size={14} />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="space-y-4">
                    {PRODUCTS.map((product) => (
                        <div key={product.id} className="flex gap-6 border border-[#2B2B2B]/20 bg-white p-4 shadow-sm">
                            <div className="w-32 h-32 bg-[#F8F7F2] border border-[#2B2B2B]/10 flex items-center justify-center">
                                <img src={product.image} alt={product.name} className="w-24 h-24 object-contain mix-blend-multiply" />
                            </div>
                            <div className="flex-1 flex justify-between items-start">
                                <div className="space-y-2">
                                    <h3 className="font-serif text-xl">{product.name}</h3>
                                    <p className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">{product.type}</p>
                                    <p className="text-sm text-[#2B2B2B]/70 font-mono max-w-xl leading-relaxed">{product.desc}</p>
                                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-[#2B2B2B]/60">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: product.color }}></div>
                                        <span>{product.ref}</span>
                                    </div>
                                </div>
                                <div className="text-right space-y-3">
                                    <p className="font-serif text-2xl">${product.price.toFixed(2)}</p>
                                    <p className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">{product.material}</p>
                                    <button
                                        onClick={() => product.isCustomizable ? changeSection('builder') : addToCart(product)}
                                        className="px-4 py-2 border border-[#2B2B2B] font-mono text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-[#2B2B2B] hover:text-[#F2F0E9] transition-colors"
                                    >
                                        {product.isCustomizable ? 'Configure' : 'Add'}
                                        {product.isCustomizable ? <ArrowRight size={14} /> : <Plus size={14} />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
          </div>
        )}

        {activeSection === 'builder' && (
            <div className="fixed inset-0 z-50 bg-[#F2F0E9]">
                <RockiiBuilder onAddToCart={handleBuilderAdd} />
            </div>
        )}

        {activeSection === 'journal' && (
            <div className="max-w-7xl mx-auto pt-12 animate-in slide-in-from-bottom-8 duration-700">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-32 items-center">
                    <div className="order-2 lg:order-1">
                        <h1 className="font-serif text-6xl md:text-8xl italic leading-[0.8] mb-12">
                            Imperfect <br/><span className="ml-24 font-sans not-italic text-lg tracking-normal text-[#2B2B2B]/60 block mt-4 max-w-xs font-light">We study the forms found in nature, rejecting the machine-polished standard.</span>
                        </h1>
                        <div className="space-y-8 font-mono text-xs leading-loose max-w-md text-[#2B2B2B]/80">
                            <p className="uppercase tracking-widest border-l-2 border-[#2B2B2B] pl-4">
                                Rockii Studios is a project by Raquel Navarro, working from her greenhouse studio in Los Angeles, CA.
                            </p>
                            <p>
                                Each piece begins with a quiet attention to form, a study of the curves, textures, and irregularities found in nature. Raquel's work centers on handcrafted, one-of-a-kind jewelry that refuses to conform to mass-produced perfection.
                            </p>
                            <p>
                                Using 925 silver clay, she captures fingerprints, dust, and the natural wobble of the hand. Each piece is fired in a kiln at 1600°F, transforming soft clay into solid silver. This process preserves every mark, every imperfection—a record of making.
                            </p>
                            <p>
                                Her pieces feature an eclectic array of materials: naturally occurring stones, fossils, and minerals alongside carefully selected human-made beads and pendants. Each combination is intentional, creating jewelry that carries both ancient memory and contemporary craft.
                            </p>
                            <div className="mt-8 aspect-video bg-[#EBEAE4] overflow-hidden border border-[#2B2B2B]/20 grayscale hover:grayscale-0 transition-all duration-700">
                                <img src={IMAGES.people_working} className="w-full h-full object-cover" alt="Workshop Process" />
                            </div>
                        </div>
                    </div>
                    <div className="relative order-1 lg:order-2">
                        <div className="aspect-[3/4] bg-[#E5E7E6] relative overflow-hidden border border-[#2B2B2B] group">
                            <img src={IMAGES.workshop_interior} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" alt="Studio Interior" />
                            <div className="absolute bottom-4 right-4 font-mono text-[10px] bg-[#F2F0E9] px-2 py-1 border border-[#2B2B2B]">
                                FIG. 01 — STUDIO
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {activeSection === 'workshops' && (
            <div className="max-w-4xl mx-auto pt-12 animate-in fade-in duration-700">
                <div className="mb-12 aspect-[2/1] w-full border border-[#2B2B2B] overflow-hidden relative group">
                    <img src={IMAGES.workshop_exterior} alt="Workshop Exterior" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2B2B2B]/50 to-transparent flex items-end p-8">
                        <h2 className="text-[#F2F0E9] font-serif text-5xl italic">The Greenhouse</h2>
                    </div>
                </div>

                <SectionHeader title="Session Calendar" subtitle="Silver Lake, CA" />

                <div className="border-t border-[#2B2B2B]">
                    {WORKSHOPS.map((ws, i) => (
                        <div key={i} className="grid grid-cols-1 md:grid-cols-12 py-8 border-b border-[#2B2B2B] items-baseline gap-4 group hover:bg-[#EBEAE4] transition-colors px-4 -mx-4">
                            <div className="col-span-3 font-mono text-sm">{ws.date}</div>
                            <div className="col-span-3 font-serif text-xl italic">{ws.day}</div>
                            <div className="col-span-3 font-mono text-xs text-[#2B2B2B]/60">{ws.time}</div>
                            <div className="col-span-3 text-right">
                                {ws.seats > 0 ? (
                                    <button onClick={() => addToCart(PRODUCTS[4])} className="font-mono text-[10px] uppercase border border-[#2B2B2B] px-4 py-2 hover:bg-[#2B2B2B] hover:text-[#F2F0E9]">
                                        Book Seat — $100
                                    </button>
                                ) : (
                                    <span className="font-mono text-[10px] uppercase line-through opacity-50">Sold Out</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

      </main>

      <AnimatePresence>
        {isCartOpen && (
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 80, damping: 20 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[420px] bg-[#2B2B2B] text-[#F2F0E9] z-50 shadow-2xl"
          >
            <div className="p-6 flex items-center justify-between border-b border-[#F2F0E9]/10">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#F2F0E9]/60">Cart</p>
                <h3 className="font-serif text-2xl">Selected Pieces</h3>
              </div>
              <button onClick={() => setIsCartOpen(false)} className="w-10 h-10 rounded-full border border-[#F2F0E9]/40 flex items-center justify-center hover:bg-[#F2F0E9] hover:text-[#2B2B2B] transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto h-[calc(100%-180px)]">
              {cart.length === 0 ? (
                <p className="font-mono text-xs text-[#F2F0E9]/60">Your cart is empty. Add a piece to get started.</p>
              ) : (
                cart.map((item, index) => (
                  <div key={index} className="border border-[#F2F0E9]/10 p-4 rounded-lg bg-[#1F1F1F]">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <h4 className="font-serif text-xl">{item.name}</h4>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-[#F2F0E9]/60">{item.ref || 'Custom'}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-serif text-xl">${item.price?.toFixed(2) || '—'}</p>
                        <button onClick={() => removeFromCart(index)} className="font-mono text-[10px] uppercase tracking-widest text-[#F2F0E9]/60 hover:text-red-300">Remove</button>
                      </div>
                    </div>
                    {item.desc && <p className="font-mono text-xs text-[#F2F0E9]/70 mt-3 leading-relaxed">{item.desc}</p>}
                  </div>
                ))
              )}
            </div>

            <div className="p-6 border-t border-[#F2F0E9]/10">
              <div className="flex justify-between items-center mb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#F2F0E9]/60">Total</span>
                <span className="font-serif text-2xl">
                  ${cart.reduce((sum, item) => sum + (item.price || 0), 0).toFixed(2)}
                </span>
              </div>
              <button className="w-full py-3 bg-[#F2F0E9] text-[#2B2B2B] font-mono text-[11px] uppercase tracking-[0.3em] hover:bg-white transition-colors">
                Checkout (placeholder)
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-transparent z-30 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

    </div>
  );
}
