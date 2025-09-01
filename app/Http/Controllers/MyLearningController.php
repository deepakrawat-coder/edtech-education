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
    //     $course = Course::with(['units.topics.videos', 'units.videos', 'videos'])
    //         ->where('slug', $slug)
    //         ->first();

    //     if (!$course) {
    //         abort(404, 'Course not found');
    //     }

    //     $courseVideos = $course->videos
    //         ->filter(fn($vid) => $vid->status) 
    //         ->map(function ($vid) {
    //             return [
    //                 'id'        => $vid->id,
    //                 'embed_url' => $vid->embed_url,
    //                 'type'      => $vid->video_type,
    //                 'path'      => $vid->video_path,
    //                 'duration'  => $vid->duration,
    //                 'status'    => $vid->status,
    //             ];
    //         });

    //     $units = $course->units
    //         ->map(function ($unit) {
    //             $unitVideos = $unit->videos->filter(fn($vid) => $vid->status)->map(function ($vid) {
    //                 return [
    //                     'id'        => $vid->id,
    //                     'embed_url' => $vid->embed_url,
    //                     'type'      => $vid->video_type,
    //                     'path'      => $vid->video_path,
    //                     'duration'  => $vid->duration,
    //                     'status'    => $vid->status,
    //                 ];
    //             });

    //             $topics = $unit->topics->map(function ($topic) {
    //                 $topicVideos = $topic->videos->filter(fn($vid) => $vid->status)->map(function ($vid) {
    //                     return [
    //                         'id'        => $vid->id,
    //                         'embed_url' => $vid->embed_url,
    //                         'type'      => $vid->video_type,
    //                         'path'      => $vid->video_path,
    //                         'duration'  => $vid->duration,
    //                         'status'    => $vid->status,
    //                     ];
    //                 });

    //                 return [
    //                     'id'     => $topic->id,
    //                     'name'   => $topic->name,
    //                     'videos' => $topicVideos,
    //                 ];
    //             })->filter(fn($topic) => $topic['videos']->isNotEmpty()); 
    //             return [
    //                 'id'     => $unit->id,
    //                 'title'  => $unit->title,
    //                 'videos' => $unitVideos,
    //                 'topics' => $topics,
    //             ];
    //         })->filter(fn($unit) => $unit['videos']->isNotEmpty() || $unit['topics']->isNotEmpty()); 

    //     return Inertia::render('student/mylearning/CoursePlayer', [
    //         'courseData' => [
    //             'id'                 => $course->id,
    //             'name'               => $course->name,
    //             'slug'               => $course->slug,
    //             'image'              => $course->image,
    //             'short_description'  => $course->short_description,
    //             'duration'           => $course->duration,
    //             'price'              => $course->price,
    //             'rating'             => $course->rating,
    //             'content'            => $course->content,
    //             'videos'             => $courseVideos,
    //             'units'              => $units,
    //         ]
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

        /** ----------------- Course Level Videos (no unit_id, no topic_id) ----------------- */
        $courseVideos = $course->videos
            ->filter(fn($vid) => $vid->status && $vid->unit_id === null && $vid->topic_id === null)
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

        /** ----------------- Units ----------------- */
        $units = $course->units
            ->map(function ($unit) {
                /** ---- Unit Level Videos (has unit_id, no topic_id) ---- */
                $unitVideos = $unit->videos
                    ->filter(fn($vid) => $vid->status && $vid->unit_id !== null && $vid->topic_id === null)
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

                /** ---- Topics inside this Unit ---- */
                $topics = $unit->topics->map(function ($topic) {
                    /** ---- Topic Level Videos (has course_id, unit_id, topic_id) ---- */
                    $topicVideos = $topic->videos
                        ->filter(fn($vid) => $vid->status && $vid->unit_id !== null && $vid->topic_id !== null)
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

                    return [
                        'id'     => $topic->id,
                        'name'   => $topic->name,
                        'videos' => $topicVideos,
                    ];
                })->filter(fn($topic) => $topic['videos']->isNotEmpty());

                return [
                    'id'     => $unit->id,
                    'title'  => $unit->title,
                    'videos' => $unitVideos,
                    'topics' => $topics,
                ];
            })
            ->filter(fn($unit) => $unit['videos']->isNotEmpty() || $unit['topics']->isNotEmpty());
        // dd(['courseData' => [
        //     'id'                => $course->id,
        //     'name'              => $course->name,
        //     'slug'              => $course->slug,
        //     'image'             => $course->image,
        //     'short_description' => $course->short_description,
        //     'duration'          => $course->duration,
        //     'price'             => $course->price,
        //     'rating'            => $course->rating,
        //     'content'           => $course->content,
        //     'videos'            => $courseVideos, // ✅ Only course-level videos
        //     'units'             => $units,        // ✅ Units with unit-level + topic-level videos
        // ]]);
        /** ----------------- Return Data ----------------- */
        return Inertia::render('student/mylearning/CoursePlayer', [
            'courseData' => [
                'id'                => $course->id,
                'name'              => $course->name,
                'slug'              => $course->slug,
                'image'             => $course->image,
                'short_description' => $course->short_description,
                'duration'          => $course->duration,
                'price'             => $course->price,
                'rating'            => $course->rating,
                'content'           => $course->content,
                'videos'            => $courseVideos, // ✅ Only course-level videos
                'units'             => $units,        // ✅ Units with unit-level + topic-level videos
            ]
        ]);
    }
}
