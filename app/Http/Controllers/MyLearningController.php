<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Enrolls;
use App\Models\Video;
use GuzzleHttp\Psr7\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MyLearningController extends Controller
{
    public function index(Request $request)
    {
        $studentId = Auth::guard('student')->user()->id;
        $enrolls = Enrolls::with(['course'])
            ->where('student_id', $studentId)
            ->where('status', 'paid')
            ->get()
            ->pluck('course');
        $coursesinfo = $enrolls->filter()->map(function ($course) {
            return [
                'id' => $course->id,
                'image' => $course->image,
                'name' => $course->name,
                'short_description' => $course->short_description,
                'slug' => $course->slug,
                'progress' => $course->progress ?? 0, // optional
            ];
        })->values();
        return Inertia::render('student/mylearning/Index', [
            'coursesinfo' => $coursesinfo,
        ]);
    }
    // public function coursevideo(Video $video, Response $response, $slug)
    // {
    //     $course = Course::with('units.topics', 'videos')
    //         ->where('slug', $slug)
    //         ->first();

    //     $course['embed_url'] = $course->video->embed_url;
    //     $course['id'] = $course->video->id;
    //     $course['embed_url'] = $course->video->video_type;
    //     $course['embed_url'] = $course->video->video_path;
    //     $course['embed_url'] = $course->video->duration;
    //     $course['embed_url'] = $course->video->status;  
    //     dd($course->getAttribute());     
    //     $units = collect();
    //     if ($course->units->isNotEmpty()) {
    //         $units = $course->units->map(function ($unitinfo) {
    //             return [
    //                 'id' => $unitinfo->id,
    //                 'title' => $unitinfo->title,
    //                 'topics' => $unitinfo->topics->map(function ($topic) {
    //                     return [
    //                         'id' => $topic->id,
    //                         'topic_name' => $topic->name,
    //                     ];
    //                 }),
    //             ];
    //         });
    //     }

    //     dd($units);

    //     return Inertia::render('student/mylearning/CoursePlayer', [
    //         'course_overview' => $course,
    //         'units' => $units,
    //     ]);
    // }
    public function coursevideo(Video $video, Response $response, $slug)
    {
        $course = Course::with(['units.topics.videos', 'units.videos', 'videos'])
            ->where('slug', $slug)
            ->first();

        if (!$course) {
            abort(404, 'Course not found');
        }
        // dd($course->toArray());
        // Course-level videos (sirf jinke video ho)
        $courseVideos = $course->videos
            ->filter(fn($vid) => $vid->status) // ya koi condition jo active videos dikhaye
            ->map(function ($vid) {
                return [
                    'id'        => $vid->id,
                    'embed_url' => $vid->embed_url,
                    'type'      => $vid->video_type,
                    'path'      => $vid->video_path,
                    'duration'  => $vid->duration,
                    'status'    => $vid->status,
                ];
            });

        // Units + Topics + Videos
        $units = $course->units
            ->map(function ($unit) {
                $unitVideos = $unit->videos->filter(fn($vid) => $vid->status)->map(function ($vid) {
                    return [
                        'id'        => $vid->id,
                        'embed_url' => $vid->embed_url,
                        'type'      => $vid->video_type,
                        'path'      => $vid->video_path,
                        'duration'  => $vid->duration,
                        'status'    => $vid->status,
                    ];
                });

                $topics = $unit->topics->map(function ($topic) {
                    $topicVideos = $topic->videos->filter(fn($vid) => $vid->status)->map(function ($vid) {
                        return [
                            'id'        => $vid->id,
                            'embed_url' => $vid->embed_url,
                            'type'      => $vid->video_type,
                            'path'      => $vid->video_path,
                            'duration'  => $vid->duration,
                            'status'    => $vid->status,
                        ];
                    });

                    return [
                        'id'     => $topic->id,
                        'name'   => $topic->name,
                        'videos' => $topicVideos,
                    ];
                })->filter(fn($topic) => $topic['videos']->isNotEmpty()); // sirf un topics ko show karo jinke video ho

                return [
                    'id'     => $unit->id,
                    'title'  => $unit->title,
                    'videos' => $unitVideos,
                    'topics' => $topics,
                ];
            })->filter(fn($unit) => $unit['videos']->isNotEmpty() || $unit['topics']->isNotEmpty()); // sirf un units ko show karo jinke video ho
        // dd(['courseData' => [
        //     'id'                 => $course->id,
        //     'name'               => $course->name,
        //     'slug'               => $course->slug,
        //     'image'              => $course->image,
        //     'short_description'  => $course->short_description,
        //     'duration'           => $course->duration,
        //     'price'              => $course->price,
        //     'rating'             => $course->rating,
        //     'content'            => $course->content,
        //     'videos'             => $courseVideos,
        //     'units'              => $units,
        // ]]);
        return Inertia::render('student/mylearning/CoursePlayer', [
            'courseData' => [
                'id'                 => $course->id,
                'name'               => $course->name,
                'slug'               => $course->slug,
                'image'              => $course->image,
                'short_description'  => $course->short_description,
                'duration'           => $course->duration,
                'price'              => $course->price,
                'rating'             => $course->rating,
                'content'            => $course->content,
                'videos'             => $courseVideos,
                'units'              => $units,
            ]
        ]);
    }
}
