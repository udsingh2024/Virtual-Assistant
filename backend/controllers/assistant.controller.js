import moment from "moment";
import geminResponse from "../gemini.js";
import User from "../models/user.model.js"


export const askToAssistant = async (req, res)=>{
    try {
        const {command} = req.body;
        
        const user = await User.findById(req.userId);
        // const user = await User.findOne();
        user.history.push(command)
        user.save()
        const userName = user.name;
        const assistantName = user.assistantName;
        
        const result = await geminResponse(command, assistantName, userName);

        const jsonMatch = result.match(/{[\s\S]*}/)
        if(!jsonMatch){
            return res.status(400).json({
                response: "sorry i can't understand you"
            })
        }
        
        const assistantResponse = JSON.parse(jsonMatch[0]);
        
        const type = assistantResponse.type

        switch(type){
            case 'get_date': 
                return res.json({
                    type,
                    userInput : assistantResponse.userInput,
                    response: `current date is ${moment().format("YYYY-MM-DD")}`
                });
            case 'get_time' : 
                return res.json({
                    type,
                    userInput : assistantResponse.userInput,
                    response: `current time is ${moment().format("hh:mm A")}`
                });
            case 'get_year' : 
                return res.json({
                    type,
                    userInput : assistantResponse.userInput,
                    response: `current Year is ${moment().format("YYYY")}`
                });
            case 'get_day':
                return res.json({
                    type,
                    userInput : assistantResponse.userInput,
                    response: `current day is ${moment().format("dddd")}`
                });
            case 'get_month':    
                return res.json({
                    type,
                    userInput : assistantResponse.userInput,
                    response: `current month is ${moment().format("MMMM")}`
                });
            case 'whatsapp_send':
               return res.json({
                    type,
                    userInput: assistantResponse.userInput,
                    contactName: assistantResponse.contactName, 
                    message: assistantResponse.message,         
                    response: assistantResponse.response
                });
            case 'google_search':
            case 'youtube_search':
            case 'youtube_play':
            case 'stop_song':
            case 'general':
            case 'can_you':
            case 'calculator':
            case 'calculator_open':
            case 'instagram_open':
            case 'facebook-_open':
            case 'weather_show':
                return res.json({
                    type,
                    userInput: assistantResponse.userInput,
                    response: assistantResponse.response
                });
            default:
                return res.json({response: "I didn't understand that command."})
        }

    } catch (error) {
        return res.status(500).json({
            response: "assistant Error occured" 
        });
    }
}