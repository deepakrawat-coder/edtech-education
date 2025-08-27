import 'swiper/css';
import 'swiper/css/pagination';
import { Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

interface BannerSlide {
    id: number;
    title: string;
    description: string;
    bannerimage: string;
    status: boolean;
}

interface BannerProps {
    banners?: BannerSlide[];
}

export default function Banner({ banners = [] }: BannerProps) {
    return (
        <div className="container mt-20">
            {/* <div className="rounded-xl bg-yellow-50 p-8"> */}
            <div className="rounded-xl bg-yellow-50 p-8" style={{ backgroundColor: '#dcd9932e' }}>
                <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
                    {/* Left Side Text */}
                    <div>
                        {banners.length > 0 ? (
                            <>
                                <h1 className="mb-4 text-7xl font-bold text-black dark:text-white">{banners[0].title}</h1>
                                <p
                                    className="mb-6 text-lg text-gray-700 dark:text-white"
                                    dangerouslySetInnerHTML={{ __html: banners[0].description }}
                                />
                                <button className="rounded-lg bg-yellow-400 px-6 py-2 text-white shadow-md hover:bg-yellow-600">Learn More</button>
                            </>
                        ) : (
                            <h1 className="text-2xl font-bold text-zinc-500">No Banner Data</h1>
                        )}
                    </div>

                    {/* Right Side Swiper Slider */}
                    <div>
                        <Swiper
                            modules={[Pagination]}
                            pagination={{ clickable: true }}
                            spaceBetween={20}
                            slidesPerView={1}
                            className="rounded-lg shadow-lg"
                        >
                            {banners.length > 0 ? (
                                banners.map((slide) => (
                                    <SwiperSlide key={slide.id} className="bg-white">
                                        <img
                                            src={`/storage/${slide.bannerimage}`}
                                            alt={slide.title}
                                            className="h-[600px] w-full rounded-lg object-fill"
                                        />
                                    </SwiperSlide>
                                ))
                            ) : (
                                <>
                                    <SwiperSlide className="bg-white">
                                        <img
                                            src="https://via.placeholder.com/400x600"
                                            alt="Placeholder 1"
                                            className="h-[600px] w-full rounded-lg object-cover"
                                        />
                                    </SwiperSlide>
                                    <SwiperSlide className="bg-white">
                                        <img
                                            src="https://via.placeholder.com/400x600/ff0000/ffffff"
                                            alt="Placeholder 2"
                                            className="h-[600px] w-full rounded-lg object-cover"
                                        />
                                    </SwiperSlide>
                                    <SwiperSlide className="bg-white">
                                        <img
                                            src="https://via.placeholder.com/400x600/00ff00/ffffff"
                                            alt="Placeholder 3"
                                            className="h-[600px] w-full rounded-lg object-cover"
                                        />
                                    </SwiperSlide>
                                </>
                            )}
                        </Swiper>
                    </div>
                </div>
            </div>
        </div>
    );
}
