import { Link } from "react-router-dom";

const Footer = () => (
    <footer className="bg-[#0b213b] text-slate-300 text-sm">
        <div className="max-w-7xl mx-auto px-5 py-10">
            <div className="flex flex-col gap-7 sm:flex-row sm:items-center justify-between">
                <div>
                    <Link to="/" className="inline-flex items-center gap-2 text-xl font-bold tracking-tight text-white">
                        <img src="/career.svg" alt="" width="32" height="32" />
                        <span>Career<span className="text-teal-300">Connect</span></span>
                    </Link>
                    <p className="mt-3">Connecting job seekers with teams looking for their skills.</p>
                </div>
                <nav aria-label="Footer" className="flex flex-wrap gap-6 font-medium text-white">
                    <Link className="hover:text-teal-300" to="/">Home</Link>
                    <Link className="hover:text-teal-300" to="/jobs">Jobs</Link>
                    <Link className="hover:text-teal-300" to="/browse">Browse</Link>
                </nav>
            </div>
            <p className="mt-8 border-t border-white/15 pt-5 text-xs">
                &copy; {new Date().getFullYear()} CareerConnect. All rights reserved.
            </p>
        </div>
    </footer>
);

export default Footer;
