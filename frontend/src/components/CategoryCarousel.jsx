import { Code2, Server, BarChart3, Palette, Layers, Cloud, PenTool } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const icons = [Code2, Server, BarChart3, Palette, Layers, Cloud, PenTool];
const category = [
    "Frontend Developer",
    "Backend Developer",
    "Data Science",
    "Graphic Designer",
    "FullStack Developer",
    "DevOps Engineer",
    "UI/UX Designer",
]

const RoleIcon = ({ icon: Icon }) => <Icon className="text-teal-700 dark:text-teal-300" />;

const CategoryCarousel = () => {
    const navigate = useNavigate();
    const searchJobHandler = (query) => {
        navigate(`/browse?keyword=${encodeURIComponent(query)}`);
    }

    return (
        <section className='py-12 bg-card border-b'>
            <div className='max-w-6xl mx-auto px-14'>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className='text-center mb-6'
                >
                    
                    <h2 className='text-3xl font-bold mt-2 text-foreground'>
                        Browse Popular Roles
                    </h2>
                </motion.div>

                <Carousel className="w-full">
                    <CarouselContent className="-ml-2 py-2">
                        {category.map((cat, index) => (
                            <CarouselItem key={index} className="sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5 pl-2">
                                <motion.button
                                    whileHover={{ y: -2 }}
                                    whileTap={{ scale: 0.97 }}
                                    onClick={() => searchJobHandler(cat)}
                                    className='w-full h-full flex flex-col items-center gap-3 py-5 px-2 rounded-xl text-sm font-semibold border bg-background hover:border-teal-500 hover:shadow-md transition-colors'
                                >
                                    <RoleIcon icon={icons[index]} />
                                    {cat}
                                </motion.button>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious className='border-teal-200 dark:border-teal-800 hover:bg-[#087970] hover:text-white hover:border-[#087970] transition-all' />
                    <CarouselNext className='border-teal-200 dark:border-teal-800 hover:bg-[#087970] hover:text-white hover:border-[#087970] transition-all' />
                </Carousel>
            </div>
        </section>
    )
}

export default CategoryCarousel