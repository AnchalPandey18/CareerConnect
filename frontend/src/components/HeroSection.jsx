import { useState } from 'react'
import { Button } from './ui/button'
import { Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const stats = [
    { value: "10K+", label: "Jobs Posted" },
    { value: "5K+", label: "Companies" },
    { value: "50K+", label: "Job Seekers" },
]

const HeroSection = () => {
    const [query, setQuery] = useState("");
    const [focused, setFocused] = useState(false);
    const navigate = useNavigate();

    const searchJobHandler = () => {
        navigate(`/browse?keyword=${encodeURIComponent(query.trim())}`);
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') searchJobHandler();
    }

    return (
        <section className="hero-gradient relative isolate overflow-hidden text-white">
            <svg aria-hidden="true" viewBox="0 0 1440 480" preserveAspectRatio="none" className="absolute inset-0 w-full h-full -z-10">
                {Array.from({ length: 22 }, (_, i) => (
                    <path key={i} d={`M-20 ${170+i*12} C320 220 200 610 760 520 S1280 ${80+i*20} 1470 ${110+i*13}`}
                        fill="none" stroke="#64e7da" strokeOpacity=".14" />
                ))}
            </svg>
            <div className="mx-auto max-w-5xl px-4 py-14 md:py-20 text-center">
                <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight">
                    Find your <span className="text-teal-300">next role</span>
                </h1>
                <p className="text-slate-200 sm:text-lg mt-5 mb-8">
                    Explore openings by job title, skill or company with CareerConnect.
                </p>

                {/* Search Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className={`flex bg-card p-1.5 w-full max-w-2xl mx-auto rounded-2xl overflow-hidden transition-all duration-300 ${
                        focused
                            ? 'shadow-2xl shadow-teal-500/40 ring-2 ring-teal-400'
                            : 'shadow-xl shadow-black/30'
                    }`}
                >
                    <div className='flex items-center flex-1 min-w-0 px-2 sm:px-4 py-1'>
                        <Search className='w-5 h-5 text-teal-400 mr-3 flex-shrink-0' />
                        <input
                            type="text"
                            aria-label="Search jobs" placeholder="Job title, skill or company"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onFocus={() => setFocused(true)}
                            onBlur={() => setFocused(false)}
                            onKeyDown={handleKeyDown}
                            className='min-w-0 flex-1 bg-transparent outline-none border-none text-foreground placeholder:text-muted-foreground text-sm py-4'
                        />
                    </div>
                    <Button
                        onClick={searchJobHandler}
                        className='brand-gradient text-white px-3 sm:px-7 py-3 text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity h-auto'
                    >
                        Search Jobs
                    </Button>
                </motion.div>

                {/* Stats */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    className='flex items-center justify-center gap-6 sm:gap-14 mt-10'
                >
                    {stats.map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 + i * 0.1 }}
                            className='text-center'
                        >
                            <div className='text-xl sm:text-2xl font-bold text-white'>{stat.value}</div>
                            <div className='text-slate-300 text-xs sm:text-sm mt-1'>{stat.label}</div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    )
}

export default HeroSection