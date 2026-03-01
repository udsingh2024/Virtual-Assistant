import { useContext, useRef, useState } from 'react';
import { userDataContext } from '../context/userContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useEffect } from 'react';
import { contacts } from '../context/contactData';
import bg from '../assets/bg-gif.gif'
import li from '../assets/lisstening.gif'


function Home(){

    const {userData, serverUrl, setUserData, getAssistantResponse, executeAction} = useContext(userDataContext);
    const navigate = useNavigate();

    const [userText, setUserText] = useState("");
    const [aiText, setAiText] = useState("");

    const [listening, setListening] = useState(false);
    const isSpeakingRef = useRef(false);
    const recognitionRef = useRef(null);
    const synth = window.speechSynthesis

    const handleLogout = async ()=>{
        try {
            const res = await axios.get(`${serverUrl}/api/auth/logout`,{withCredentials:true});
            if(res?.data?.success){
                toast.success(res?.data?.message);
            }

            setUserData(null)
            navigate("/signin")
        } catch (error) {
            setUserData(null);
            toast.error(error);
        }
    }


    const startRecogintion = ()=>{
        try {
            recognitionRef.current?.start();
            setListening(true);
        } catch (error) {
            if(!error.message.includes("start")){
                console.error("Recognition error:",error);
            }
        }
    }

    const speak = (text)=>{
        const utterence = new SpeechSynthesisUtterance(text)
        // utterence.lang = 'hi-IN';
        // const voices = window.speechSynthesis.getVoices()
        // const hindiVoice = voices.find(v => v.lang === 'hi-IN');
        // if(hindiVoice){
        //     utterence.voice = hindiVoice
        // }
        isSpeakingRef.current = true;
        utterence.onend= ()=>{
            setAiText("");
            isSpeakingRef.current = false;
            startRecogintion();
        }
        synth.speak(utterence);
        console.log(utterence);
    }

    const handleCommand = async (data)=>{
        const {type, userInput, response}=data;
        speak(response)
        if(type === 'google_search'){
            const query = encodeURIComponent(userInput);
            window.open(`https://www.google.com/search?q=${query}`, '_blank');
        }
        if(type === 'calculator_open'){
            window.open(`https://www.google.com/search?q=calculator`, '_blank');
        }
        if(type === 'instagram_open'){
            window.open(`https://www.instagram.com/`, '_blank');
        }
        if(type === 'facebook_open'){
            window.open(`https://www.facebook.com`, '_blank');
        }
        if(type === 'weather_show'){
            window.open(`https://www.google.com/search?q=weather`, '_blank');
        }
        if (type === 'youtube_play') {
            const newda = await executeAction(userInput, "playyoutube");
            // const query = encodeURIComponent(userInput + ' site:youtube.com');
            // window.open(`https://www.google.com/search?q=${query}&btnI`, '_blank');
        }
        if(type === 'youtube_search'){
            const newda = await executeAction(userInput, "openyoutube");
            console.log(newda);
            // const query = encodeURIComponent(userInput);
            // window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank');
        }
        if(type === 'stop_song'){
            const newDa = await executeAction(null,"closeyoutube");
        }
        if (type === 'whatsapp_send') {
            const { contactName, message } = data;
            let number = contacts[contactName];
            // const query = encodeURIComponent(`https://wa.me/${number}?text=${message}`);
            // const query = encodeURIComponent(`https://wa.me/${number}?text=${message}`);
            // window.open(`https://web.whatsapp.com/send?text=${encodeURIComponent(query)}`, '_blank');
            window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`);
        }

    }


    useEffect(()=>{

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

        const recognition = new SpeechRecognition();
        recognition.continuous = true,
        recognition.lang='en-US'
        
        recognitionRef.current = recognition
        
        const isRecognizingRef = { current:false }

        const safeRecognition = ()=>{
            if(!isSpeakingRef.current && !isRecognizingRef.current){
                try {
                    recognition.start();
                } catch (error) {
                    if(error.name !== "InvalidStateError"){
                        console.error("Start Error:", error);
                    }
                }
            }
        }


        recognition.onstart= ()=>{
            isRecognizingRef.current = true;
            setListening(true);
        };

        recognition.onend=()=>{
            isRecognizingRef.current = false;
            setListening(false);

            if(!isSpeakingRef.current){
                setTimeout(()=>{
                    safeRecognition();
                },1000);
            }
        };


        recognition.onerror = (event)=>{
            isRecognizingRef.current = false;
            setListening(false);
            if(event.error !== "aborted" && !isSpeakingRef.current){
                setTimeout(()=>{
                    safeRecognition();
                },1000);
            }
        };


        recognition.onresult= async (e)=>{
            const transcript = e.results[e.results.length-1][0].transcript.trim();
            
            
            recognition.stop();
            isRecognizingRef.current = false;
            setListening(false);
            if(transcript.toLowerCase().includes(userData?.user?.assistantName.toLowerCase()))
            {   
                setUserText(transcript);
                console.log("User said:", transcript);
                setAiText("")
                const data = await getAssistantResponse(transcript, "asktoassistant");
                console.log("Assistant response data:", data);
                handleCommand(data);
                setAiText(data.response);
                setUserText("");
            }
        }

        const fallback = setInterval(()=>{
            if(!isSpeakingRef.current && !isRecognizingRef.current){
                safeRecognition();
            }
        },10000);

        safeRecognition()

        return ()=>{
            recognition.stop();
            setListening(false);
            isRecognizingRef.current = false;
            clearInterval(fallback);
        }

    },[])


    return(
        <div className="w-full h-[100vh] bg-gradient-to-t from-[black] to-[#030353] flex justify-center items-center flex-col">
            {/* <button
                    onClick={()=>navigate("/customize")}
                    className='min-w-[150px] h-[45px] bg-white rounded-full cursor-pointer transition duration-300 ease-in-out  hover:scale-110  mt-[35px] text-lg text-black font-semibold absolute top-[20px] right-[20px]'>
                    Customize
            </button>
            <button
                type='submit' 
                onClick={handleLogout}
                className='min-w-[150px] h-[45px] bg-white rounded-full cursor-pointer transition duration-300 ease-in-out  hover:scale-110  mt-[35px] text-lg text-black font-semibold absolute top-[80px] right-[20px]'>
                Log Out
            </button> */}
            {/* <div className="w-full h-full flex justify-center items-center border shadow-lg overflow-hidden rounded-4xl"> */}
                {/* <img src={userData?.user?.assistantImage} className="h-full object-cover" /> */}
                <div className='w-full h-full justify-center flex relative'>
                    <img src={bg} className="w-full h-full object-cover" autoPlay loop playsInline></img>
                    {/* {!aiText && <img src={li} className='w-[200px] absolute'/>} */}
                    <h1 className='text-white absolute bottom-10 text-xl font-semibold'>{userText?userText : aiText? aiText : null}</h1>
                </div>
                

            {/* </div> */}
            {/* <h1 className='text-white text-xl mt-4 font-semibold'>I'm <span className='text-yellow-500'>{userData?.user?.assistantName}</span></h1> */}
        </div>
    )
}

export default Home;