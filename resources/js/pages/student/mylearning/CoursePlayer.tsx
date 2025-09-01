import { useEffect, useMemo, useState } from 'react';
import { FaPlayCircle } from 'react-icons/fa';

type Video = {
    id: number;
    title: string;
    embed_url: string;
    video_type: 'embed' | 'local';
    video_path?: string;
    duration?: string;
    status: boolean;
};

type Topic = {
    id: number;
    name: string;
    videos: Video[];
};

type Unit = {
    id: number;
    title: string;
    videos: Video[];
    topics: Topic[];
};

type CourseData = {
    id: number;
    name: string;
    slug: string;
    image?: string;
    short_description?: string;
    content: string;
    course_keys?: string;
    videos: Video[];
    units: Unit[];
};

export default function LmsCoursePlay({ courseData }: { courseData: CourseData }) {
    // console.log(courseData);
    const units = courseData.units || [];
    const [activeUnit, setActiveUnit] = useState<number | null>(null);
    const [activeVideoId, setActiveVideoId] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<string>('overview');

    /** ✅ Preprocess units - only keep units/topics with valid videos */
    const filteredUnits = useMemo(() => {
        return units
            .map((unit: Unit) => {
                const unitVideos = (unit.videos || []).filter((v) => v.status);
                const topicsWithVideos =
                    (unit.topics || [])
                        .map((topic) => {
                            const topicVideos = (topic.videos || []).filter((v) => v.status);
                            return { ...topic, videos: topicVideos };
                        })
                        .filter((t) => t.videos.length > 0) || [];
                if (unitVideos.length === 0 && topicsWithVideos.length === 0) return null;
                return { ...unit, videos: unitVideos, topics: topicsWithVideos };
            })
            .filter(Boolean) as Unit[];
    }, [units]);

    /** ✅ Flatten all videos */
    const allVideos: Video[] = useMemo(() => {
        const videos: Video[] = [];
        filteredUnits.forEach((unit) => {
            if (unit.videos) videos.push(...unit.videos);
            unit.topics.forEach((topic) => {
                if (topic.videos) videos.push(...topic.videos);
            });
        });
        return videos;
    }, [filteredUnits]);
    // console.log(filteredUnits);
    /** ✅ Set default active unit & video */
    useEffect(() => {
        if (filteredUnits.length > 0) {
            setActiveUnit(filteredUnits[0].id);
        }
        if (allVideos.length > 0) {
            setActiveVideoId(allVideos[0].id);
        }
    }, [filteredUnits, allVideos]);

    /** ✅ Current video */
    const currentVideo = allVideos.find((v) => v.id === activeVideoId) || null;

    /** ✅ Parse course keys */
    const parsedCourseKeys = useMemo(() => {
        if (!courseData.course_keys) return [];
        try {
            return JSON.parse(courseData.course_keys);
        } catch {
            return courseData.course_keys.split(',').map((k) => k.trim());
        }
    }, [courseData.course_keys]);

    const tabs = [
        { key: 'playlist', label: 'Playlist', mobileOnly: true },
        { key: 'overview', label: 'Overview' },
        { key: 'query', label: 'Query' },
        { key: 'attachments', label: 'Attachments' },
        { key: 'feedback', label: 'Course Feedback' },
    ];
    // console.log(currentVideo);
    return (
        <div className="min-h-screen bg-gray-100 p-4 pt-20 sm:px-10 md:px-16 lg:px-20 xl:px-22">
            <h1 className="mb-4 text-2xl font-bold text-gray-800 md:text-3xl">{courseData.name}</h1>
            <div className="grid gap-6 lg:grid-cols-10">
                {/* 🎬 Video Player Section */}
                <div className="lg:col-span-6 xl:col-span-7">
                    {currentVideo ? (
                        <div className="overflow-hidden rounded-lg bg-black shadow-lg">
                            {currentVideo.type === 'embed' ? (
                                <iframe
                                    className="aspect-video w-full"
                                    src={currentVideo.embed_url || ''}
                                    title={currentVideo.title}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            ) : (
                                <video className="aspect-video w-full" controls src={`/storage/${currentVideo.path || ''}`} />
                            )}
                        </div>
                    ) : (
                        <div className="flex h-64 items-center justify-center rounded-lg bg-gray-300">No video available</div>
                    )}

                    {/* 📌 Tabs */}
                    <div className="mt-4 border-b border-gray-300">
                        <nav className="flex flex-wrap gap-4 text-sm font-medium text-gray-600">
                            {tabs.map((tab) => {
                                if (tab.mobileOnly && typeof window !== 'undefined' && window.innerWidth >= 1024) return null;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`pb-2 transition ${
                                            activeTab === tab.key ? 'border-b-2 border-blue-600 text-blue-600' : 'hover:text-blue-500'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>

                    {/* 📌 Tab Content */}
                    <div className="mt-4 rounded-lg bg-white p-4 shadow">
                        {activeTab === 'overview' && (
                            <div>
                                <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: courseData.content }} />
                                {parsedCourseKeys.length > 0 && (
                                    <div className="mt-3">
                                        <h2 className="mb-2 text-lg font-semibold md:text-xl">What You Get In This Course:</h2>
                                        <ul className="list-disc pl-5 text-gray-700">
                                            {parsedCourseKeys.map((item, index) => (
                                                <li key={index}>{item}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'query' && (
                            <div>
                                <textarea
                                    placeholder="Type your question..."
                                    className="w-full rounded-lg border border-gray-300 p-2 focus:border-blue-500 focus:ring focus:ring-blue-200"
                                />
                                <button className="mt-3 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Submit</button>
                            </div>
                        )}

                        {activeTab === 'attachments' && (
                            <ul className="list-disc pl-5 text-blue-600">
                                <li>
                                    <a href="#">Project Starter Files.zip</a>
                                </li>
                                <li>
                                    <a href="#">Course Slides.pdf</a>
                                </li>
                                <li>
                                    <a href="#">Cheat Sheet.docx</a>
                                </li>
                            </ul>
                        )}

                        {activeTab === 'feedback' && (
                            <div>
                                <textarea
                                    placeholder="Write your feedback..."
                                    className="w-full rounded-lg border border-gray-300 p-2 focus:border-blue-500 focus:ring focus:ring-blue-200"
                                />
                                <button className="mt-3 rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700">Submit Feedback</button>
                            </div>
                        )}

                        {activeTab === 'playlist' && (
                            <div>
                                {allVideos.length > 0 ? (
                                    allVideos.map((video) => (
                                        <button
                                            key={video.id}
                                            onClick={() => setActiveVideoId(video.id)}
                                            className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left transition ${
                                                activeVideoId === video.id ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'
                                            }`}
                                        >
                                            <span className="font-medium">{video.title}</span>
                                            <span className="text-sm opacity-70">{video.duration}</span>
                                        </button>
                                    ))
                                ) : (
                                    <p>No videos available</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* 📌 Playlist Sidebar (Desktop Only) */}
                <div className="hidden lg:col-span-4 lg:block xl:col-span-3">
                    <div className="space-y-4 rounded-lg bg-white p-4 shadow-lg">
                        <h3 className="text-lg font-semibold text-gray-800">Course Playlist</h3>

                        {filteredUnits.length > 0 ? (
                            filteredUnits.map((unit) => (
                                <div key={unit.id} className="mb-2">
                                    {/* Unit Accordion */}
                                    <button
                                        className="flex w-full items-center justify-between rounded-md bg-gray-100 px-4 py-2 text-left font-medium hover:bg-gray-200"
                                        onClick={() => setActiveUnit(unit.id === activeUnit ? null : unit.id)}
                                    >
                                        <span>{unit.title}</span>
                                        <span>{unit.videos[0]?.duration || ''}</span>
                                    </button>

                                    {activeUnit === unit.id && (
                                        <div className="mt-2 space-y-2">
                                            {/* Unit Videos */}
                                            {unit.videos.map((vid) => (
                                                <button
                                                    key={vid.id}
                                                    onClick={() => setActiveVideoId(vid.id)}
                                                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition ${
                                                        activeVideoId === vid.id ? 'bg-blue-600 text-white' : 'bg-gray-50 hover:bg-gray-100'
                                                    }`}
                                                >
                                                    <span>{vid.title}</span>
                                                    <span className="opacity-70">{vid.duration}</span>
                                                </button>
                                            ))}

                                            {/* Topic Videos */}
                                            {unit.topics.map((topic) => (
                                                <div key={topic.id} className="ml-2">
                                                    <h4 className="text-sm font-medium text-gray-700">{topic.name}</h4>
                                                    <div className="ml-2 space-y-1">
                                                        {topic.videos.map((vid) => (
                                                            <button
                                                                key={vid.id}
                                                                onClick={() => setActiveVideoId(vid.id)}
                                                                className={`flex w-full items-center justify-between rounded-md px-3 py-1 text-sm transition ${
                                                                    activeVideoId === vid.id
                                                                        ? 'bg-blue-600 text-white'
                                                                        : 'bg-gray-50 hover:bg-gray-100'
                                                                }`}
                                                            >
                                                                <span className="flex items-center gap-1">
                                                                    <FaPlayCircle className="text-blue-600" />
                                                                    {vid.title}
                                                                </span>
                                                                <span className="opacity-70">{vid.duration}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <p>No videos available</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
