import express from 'express';
import ffmpeg from 'fluent-ffmpeg';
import { convertVideo, deleteFile, downloadRawVideo, setupDirectories, uploadProcessedVideo } from './storage';

setupDirectories();

const app = express();

app.use(express.json());

app.post('/process-video', async (req, res) => {
    let data;
    try {
        const message = Buffer.from(req.body.message.data, 'base64').toString('utf8');
        data = JSON.parse(message);
        if (!data.name){
            throw new Error('Invalid message payload received.')
        }
    } catch (error) {
        console.error(error);
        return res.status(400).send("Bad Request: missing filename.")
    }

    const inputFileName = data.name;
    const outputFileName = `processed-${inputFileName}`

    await downloadRawVideo(inputFileName);

    try {
        await convertVideo(inputFileName, outputFileName);
    } catch(err) {
        Promise.all([await deleteFile(inputFileName), await deleteFile(outputFileName)])
        console.error(err)
        return res.status(500).send("Internal server Error: video processing failed.")
    }

    await uploadProcessedVideo(outputFileName)
    Promise.all([await deleteFile(inputFileName), await deleteFile(outputFileName)])

    return res.status(200).send("Processing finished successfully")

    
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Video Processing Service is running on http://localhost:${PORT}`)
})