import { useEffect, useState } from 'react';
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
    let units = courseData.units;
    const [activeUnit, setActiveUnit] = useState<number | null>(null);

    // Set the first available unit as active by default
    useEffect(() => {
        const firstUnitWithVideos = units.find(
            (unit: any) => (unit.videos && unit.videos.length > 0) || (unit.topics && unit.topics.some((t: any) => t.videos && t.videos.length > 0)),
        );
        if (firstUnitWithVideos) {
            setActiveUnit(firstUnitWithVideos.id);
        }
    }, [units]);

    // Preprocess units to include only videos & topics with videos
    const filteredUnits = units
        .map((unit: any) => {
            const unitVideos = unit.videos?.filter((v: any) => v.status) || [];
            const topicsWithVideos =
                unit.topics
                    ?.map((topic: any) => {
                        const topicVideos = topic.videos?.filter((v: any) => v.status) || [];
                        return { ...topic, videos: topicVideos };
                    })
                    .filter((t: any) => t.videos.length > 0) || [];
            if (unitVideos.length === 0 && topicsWithVideos.length === 0) return null;
            return { ...unit, videos: unitVideos, topics: topicsWithVideos };
        })
        .filter(Boolean);
    console.log(courseData);
    const tabs = [
        { key: 'playlist', label: 'Playlist', mobileOnly: true },
        { key: 'overview', label: 'Overview' },
        { key: 'query', label: 'Query' },
        { key: 'attachments', label: 'Attachments' },
        { key: 'feedback', label: 'Course Feedback' },
    ];

    return (
        <div className="min-h-screen bg-gray-100 p-4 pt-20 sm:px-10 md:px-16 lg:px-20 xl:px-22">
            <h1 className="mb-4 text-2xl font-bold text-gray-800 md:text-3xl">{courseData.name}</h1>
            <div className="grid gap-6 lg:grid-cols-10">
                {/* Video Player Section */}
                <div className="lg:col-span-6 xl:col-span-7">
                    {/* {currentVideo ? (
                        <div className="overflow-hidden rounded-lg bg-black shadow-lg">
                            {currentVideo.video_type === 'embed' ? (
                                <iframe
                                    className="aspect-video w-full"
                                    src={currentVideo.embed_url}
                                    title={currentVideo.title}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            ) : (
                                <video
                                    className="aspect-video w-full"
                                    controls
                                    src={currentVideo.video_path}
                                />
                            )}
                        </div>
                    ) : (
                        <div className="h-64 flex items-center justify-center rounded-lg bg-gray-300">
                            No video available
                        </div>
                    )} */}

                    {/* Nav Tabs */}
                    <div className="mt-4 border-b border-gray-300">
                        <nav className="flex flex-wrap gap-4 text-sm font-medium text-gray-600">
                            {/* {tabs.map((tab) => {
                                if (tab.mobileOnly && window.innerWidth >= 1024) return null;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`pb-2 transition ${
                                            activeTab === tab.key
                                                ? 'border-b-2 border-blue-600 text-blue-600'
                                                : 'hover:text-blue-500'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })} */}
                        </nav>
                    </div>

                    {/* Tab Content */}
                    {/* <div className="mt-4 rounded-lg bg-white p-4 shadow">
                        {activeTab === 'overview' && (
                            <div>
                                <div
                                    className="prose max-w-none text-gray-700"
                                    dangerouslySetInnerHTML={{ __html: courseData.content }}
                                />
                                {parsedCourseKeys.length > 0 && (
                                    <div className="mt-3">
                                        <h2 className="mb-2 text-lg font-semibold md:text-xl">
                                            What You Get In This Course:
                                        </h2>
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
                                <button className="mt-3 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
                                    Submit
                                </button>
                            </div>
                        )}

                        {activeTab === 'attachments' && (
                            <div>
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
                            </div>
                        )}

                        {activeTab === 'feedback' && (
                            <div>
                                <textarea
                                    placeholder="Write your feedback..."
                                    className="w-full rounded-lg border border-gray-300 p-2 focus:border-blue-500 focus:ring focus:ring-blue-200"
                                />
                                <button className="mt-3 rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700">
                                    Submit Feedback
                                </button>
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
                                                activeVideoId === video.id
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-gray-100 hover:bg-gray-200'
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
                    </div> */}
                </div>

                {/* Playlist Sidebar for Desktop */}
                <div className="hidden lg:col-span-4 lg:block xl:col-span-3">
                    <div className="space-y-4 rounded-lg bg-white p-4 shadow-lg">
                        <h3 className="text-lg font-semibold text-gray-800">Course Playlist</h3>

                        {filteredUnits.length > 0 ? (
                            filteredUnits.map((unit: any) => (
                                <div key={unit.id} className="mb-2">
                                    {/* Unit Button */}
                                    <button
                                        className="flex w-full items-center justify-between rounded-md bg-gray-100 px-4 py-2 text-left font-medium hover:bg-gray-200"
                                        onClick={() => setActiveUnit(unit.id === activeUnit ? null : unit.id)}
                                    >
                                        <span>{unit.title}</span>
                                        <span>{unit.videos[0]?.duration || ''}</span>
                                    </button>

                                    {/* Accordion for topics */}
                                    {unit.topics.length > 0 && activeUnit === unit.id && (
                                        <div className="mt-2 mx-3 space-y-2">
                                            {unit.topics.map((topic: any) => (
                                                <div key={topic.id}>
                                                    <h4 className="flex items-center justify-between gap-x-2 text-sm font-medium">
                                                        {topic.name}
                                                        <div className="flex items-center gap-x-1">
                                                            <FaPlayCircle className="text-blue-600" />
                                                            {topic.videos.map((vid: any) => (
                                                                <span>{vid.duration}</span>
                                                            ))}
                                                        </div>
                                                    </h4>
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
