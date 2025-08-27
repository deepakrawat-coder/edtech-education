import React, { useEffect, useRef, useState } from 'react';
import { useForm, router, Head } from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectContent, SelectItem } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { toast } from 'sonner';

interface Course {
  id: number;
  name: string;
}
interface Unit {
  id: number;
  title: string;
}
interface Topic {
  id: number;
  name: string;
}
interface Props {
  courses: Course[];
}

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: any;
  }
}

export default function Create({ courses }: Props) {
  const [units, setUnits] = useState<Unit[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [isCalculatingDuration, setIsCalculatingDuration] = useState(false);

  const ytPlayerRef = useRef<HTMLDivElement>(null);

  const { data, setData, post, errors } = useForm({
    course_id: '',
    unit_id: '',
    topic_id: '',
    name: '',
    video_type: 'local',
    video_path: null as File | null,
    embed_url: '',
    duration: '',
  });

  // ---- Load YouTube API once ----
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(tag);
    }
  }, []);

  // ---- Helpers ----
  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const parts = [];
    if (hrs > 0) parts.push(String(hrs).padStart(2, '0'));
    parts.push(String(mins).padStart(2, '0'));
    parts.push(String(secs).padStart(2, '0'));
    return parts.join(':');
  };

  const calculateVideoDuration = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        resolve(formatDuration(video.duration));
      };
      video.onerror = () => reject('Error calculating video duration');
      video.src = URL.createObjectURL(file);
    });
  };

  // ---- Handlers ----
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setData('video_path', file);
      setPreview(URL.createObjectURL(file));
      if (data.video_type === 'local') {
        setIsCalculatingDuration(true);
        try {
          const duration = await calculateVideoDuration(file);
          setData('duration', duration);
        } catch {
          toast.error('Failed to calculate video duration');
        } finally {
          setIsCalculatingDuration(false);
        }
      }
    }
  };

  const handleEmbedUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value.trim();
    setData('embed_url', url);
    setData('duration', '');
    setPreview(null);

    // YouTube
    const ytMatch = url.match(/(?:youtube\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch) {
      const videoId = ytMatch[1];
      setPreview(`https://www.youtube.com/embed/${videoId}`);

      const waitYT = setInterval(() => {
        if (window.YT && window.YT.Player && ytPlayerRef.current) {
          clearInterval(waitYT);
          new window.YT.Player(ytPlayerRef.current, {
            videoId,
            playerVars: { rel: 0, modestbranding: 1 },
            events: {
              onReady: (event: any) => {
                const dur = event.target.getDuration();
                setData('duration', formatDuration(dur));
              },
            },
          });
        }
      }, 300);
      return;
    }

    // Google Drive
    const gdriveMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (gdriveMatch) {
      const fileId = gdriveMatch[1];
      setPreview(`https://drive.google.com/file/d/${fileId}/preview`);
      setData('duration', ''); // Drive duration not supported
    }
  };

  // ---- Course/Unit/Topic fetch ----
  useEffect(() => {
    if (data.course_id) {
      fetch(`/videos/get-units-by-course/${data.course_id}`)
        .then(res => res.json())
        .then(json => setUnits(json))
        .catch(() => setUnits([]));
    } else {
      setUnits([]);
      setData('unit_id', '');
      setTopics([]);
      setData('topic_id', '');
    }
  }, [data.course_id]);

  useEffect(() => {
    if (data.unit_id) {
      fetch(`/videos/get-topics-by-unit/${data.unit_id}`)
        .then(res => res.json())
        .then(json => setTopics(json))
        .catch(() => setTopics([]));
    } else {
      setTopics([]);
      setData('topic_id', '');
    }
  }, [data.unit_id]);

  // ---- Submit ----
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    if (data.course_id) formData.append('course_id', data.course_id);
    if (data.unit_id) formData.append('unit_id', data.unit_id);
    if (data.topic_id) formData.append('topic_id', data.topic_id);
    formData.append('name', data.name);
    formData.append('video_type', data.video_type);
    formData.append('duration', data.duration);
    if (data.video_type === 'local' && data.video_path) {
      formData.append('video_path', data.video_path);
    } else if (data.video_type === 'embed') {
      formData.append('embed_url', data.embed_url);
    }

    router.post(route('videos.store'), formData, {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: () => {
        toast.success('Video created successfully');
        router.visit(route('videos.index'));
      },
      onError: (errors) => {
        toast.error(Object.values(errors)[0] || 'Failed to create video');
      },
    });
  };

  return (
    <AppLayout>
      <Head title="Create Video" />
      <Card className="shadow-none border-0">
        <CardContent>
          <h2 className="text-2xl font-bold mb-4">Create Video</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Course */}
            <div>
              <Label>Course (Optional)</Label>
              <Select value={data.course_id} onValueChange={val => setData('course_id', val)}>
                <SelectTrigger>
                  <div>{data.course_id ? courses.find(c => c.id === Number(data.course_id))?.name : 'Select Course'}</div>
                </SelectTrigger>
                <SelectContent>
                  {courses.map(course => (
                    <SelectItem key={course.id} value={String(course.id)}>{course.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.course_id && <div className="text-red-500 text-sm">{errors.course_id}</div>}
            </div>

            {/* Unit */}
            {units.length > 0 && (
              <div>
                <Label>Unit (Optional)</Label>
                <Select value={data.unit_id} onValueChange={val => setData('unit_id', val)}>
                  <SelectTrigger>
                    <div>{data.unit_id ? units.find(u => u.id === Number(data.unit_id))?.title : 'Select Unit'}</div>
                  </SelectTrigger>
                  <SelectContent>
                    {units.map(unit => (
                      <SelectItem key={unit.id} value={String(unit.id)}>{unit.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.unit_id && <div className="text-red-500 text-sm">{errors.unit_id}</div>}
              </div>
            )}

            {/* Topic */}
            {topics.length > 0 && (
              <div>
                <Label>Topic (Optional)</Label>
                <Select value={data.topic_id} onValueChange={val => setData('topic_id', val)}>
                  <SelectTrigger>
                    <div>{data.topic_id ? topics.find(t => t.id === Number(data.topic_id))?.name : 'Select Topic'}</div>
                  </SelectTrigger>
                  <SelectContent>
                    {topics.map(topic => (
                      <SelectItem key={topic.id} value={String(topic.id)}>{topic.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.topic_id && <div className="text-red-500 text-sm">{errors.topic_id}</div>}
              </div>
            )}

            {/* Video Title */}
            <div>
              <Label>Video Title</Label>
              <Input value={data.name} onChange={e => setData('name', e.target.value)} />
              {errors.name && <div className="text-red-500 text-sm">{errors.name}</div>}
            </div>

            {/* Duration */}
            <div>
              <Label>Duration</Label>
              <Input
                value={data.duration}
                onChange={e => setData('duration', e.target.value)}
                placeholder={isCalculatingDuration ? 'Calculating...' : 'Auto-filled (or enter manually)'}
                disabled={isCalculatingDuration}
              />
              {errors.duration && <div className="text-red-500 text-sm">{errors.duration}</div>}
            </div>

            {/* Video Type */}
            <div>
              <Label>Video Type</Label>
              <div className="flex gap-4 mt-2">
                <label>
                  <input
                    type="radio"
                    value="local"
                    checked={data.video_type === 'local'}
                    onChange={() => { setData('video_type', 'local'); setPreview(null); }}
                    className="mr-1"
                  />
                  Upload
                </label>
                <label>
                  <input
                    type="radio"
                    value="embed"
                    checked={data.video_type === 'embed'}
                    onChange={() => { setData('video_type', 'embed'); setPreview(null); }}
                    className="mr-1"
                  />
                  Embed URL (YouTube / Google Drive)
                </label>
              </div>
            </div>

            {/* Local Upload */}
            {data.video_type === 'local' && (
              <div>
                <Label>Upload Video</Label>
                <Input type="file" accept="video/*" onChange={handleFileChange} />
                {preview && <video src={preview} controls className="mt-2 max-w-md" />}
              </div>
            )}

            {/* Embed URL */}
            {data.video_type === 'embed' && (
              <div>
                <Label>Embed URL</Label>
                <Input value={data.embed_url} onChange={handleEmbedUrlChange} />
                {preview && (
                  <div className="mt-2">
                    {data.embed_url.includes('youtube') || data.embed_url.includes('youtu.be') ? (
                      <div ref={ytPlayerRef} className="aspect-video w-full rounded-md overflow-hidden" />
                    ) : (
                      <iframe
                        src={preview}
                        className="aspect-video w-full rounded-md overflow-hidden"
                        allow="autoplay"
                        allowFullScreen
                      />
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-4">
              <Button type="submit">Create Video</Button>
              <Button type="button" variant="outline" onClick={() => router.visit(route('videos.index'))}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
