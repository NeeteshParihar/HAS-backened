
const getError = async () => {
    throw new Error(
        "an error"
    )
}

try{

const error = await getError();
    

}catch(err){
    console.log(err.message);
}