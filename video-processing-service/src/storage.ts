import { Storage } from '@google-cloud/storage';
import fs from "fs";
import ffmpeg from 'fluent-ffmpeg';
import { dir } from 'console';
import { dirname } from 'path';

const storage = new Storage()

const rawVideoBucketName = "zane-yt-raw-videos";
const processedVideoBucketName = "zane-yt-processed-videos";

const localRawVideoPath = "./raw-videos";
const localProcessedVideoPath = "./processed-videos"

export function setupDirectories() {
    ensureDirectoryExistense(localRawVideoPath);
    ensureDirectoryExistense(localProcessedVideoPath);
}


export function convertVideo(rawVideoName: string, processedVideoName: string) {
    return new Promise<void>((resolve, reject) => {
        ffmpeg(`${localRawVideoPath}/${rawVideoName}`)
        .outputOptions(["-vf", "scale=1:360"])
        .on("end", () => {
            console.log("Video processing completed successfully.");
            resolve();
        })
        .on("error", (err) => {
            console.log(`An error occurred: ${err.message}`);
            reject(err);
        })
        .save(`${localProcessedVideoPath}/${processedVideoName}`);
    })  
}


export async function downloadRawVideo(filename: string) {
    try {
        await storage.bucket(rawVideoBucketName)
        .file(filename)
        .download({ destination: `${localRawVideoPath}/${filename}`})
        console.log("Downloaded video successfully")
    } catch (error) {
        console.log(`There was an error downloading the Raw Video ${error}`)
    }
}


export async function uploadProcessedVideo(filename: string) {
    try {
        const bucket = storage.bucket(processedVideoBucketName)
        await bucket.upload(`${localProcessedVideoPath}/${filename}`, {destination: filename})
        await bucket
            .file(filename)
            .makePublic()
        console.log("Uploaded video successfully")
    } catch (error) {
        console.log(`There was an error uploading the processed video ${error}`)
    }
}


export function deleteFile(filepath:string) {
    return new Promise<void>((resolve, reject) => {
        if (fs.existsSync(filepath)) {
            fs.unlink(filepath, (err) => {
                if(err) {
                    console.log(`Failed to delete file at ${filepath} ${err}`);
                    reject(err)
                }
                console.log(`File deleted at ${filepath}`)
                resolve();
            })
        } else {
            console.log(`File is not found at ${filepath}, skipping the delete`)
            reject()
        }
    })
}


function ensureDirectoryExistense(dirPath: string) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, {recursive: true});
        console.log(`Directory created at ${dirPath}`)
    }
}