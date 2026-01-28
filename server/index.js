

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const http = require('http');

const TronWeb = require('tronweb');
const tronWeb = new TronWeb({
    fullHost: 'https://api.trongrid.io',
});

const PORT  = 3000;

const app = express();
app.use(cors());
app.use(express.json());

const SECRET_KEY = "your_secret_key"
let remainingTime = 120;
let winningBet = null;

uri = "mongodb+srv://praveenjayathilake22_db_user:UHWcGqfHKKik3k7C@cluster0.aawosrk.mongodb.net/?appName=Cluster0"
mongoose.connect(uri).then(() => {
    console.log('connected to mongodb')
}).catch((err) => {
    console.log(err)
});

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Adjust this to the frontend URL/port
    }
});

setInterval(()=>{
    const remainingTime = getRemainingTime();
    io.emit('countdown', { remainingTime: remainingTime });
},1000);

io.on('connection', (socket) => {
    console.log('A client connected.');
// socket.emit('countdown', { remainingTime: re }); // Send the current countdown to newly connected clients
    socket.on('disconnect', () => {
        console.log('A client disconnected.');
    });
});

const User = mongoose.model('User', {
    username: String,
    email: String,
    password: String,
    publicKey:String,
    privateKey:String,
    balance:{
        type:Number,
        default:0
    }
});

const Bets = mongoose.model('Bets',{
    email:String,
    amount:Number,
    choice:String
});

setInterval(async ()=>{
    if(remainingTime > 0){
        remainingTime--;
    }else{
        winningBet = Math.random() > 0.5 ? "Head" : "Tail";
        // console.log(winningBet);
        await validateBets(winningBet);
        remainingTime = 120;
    }
},1000);

function getRemainingTime() {
    return remainingTime;
}

const getWinningBet = (req,res) =>{
    res.json({winningBet })
}

const createNewWallet = async () => {
    try {
        const newWallet = await tronWeb.createAccount();
        const privateKey = newWallet.privateKey;
        const publicKey = newWallet.address.base58;
        return {privateKey,publicKey};
    } catch (err) {
        console.error('Error creating wallet:', err);
    }
}




// Simple GET route
app.get('/', (req, res) => {
    res.send('Hello, Express!');
});

app.post('/api/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: 'Email already used' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const {privateKey,publicKey} = await createNewWallet();
        const user = new User({ username, email, password: hashedPassword, publicKey, privateKey });
        await user.save();

        res.status(201).json({ message: 'Signup successful' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Invalid email or password' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

        const token = jwt.sign({ email }, SECRET_KEY, { expiresIn: '1h' });

        res.json({ message: 'Login successful', token });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

const authenticateToken = (req, res, next) => {
    const header = req.headers['authorization'];
    const token = header.split(' ')[1];
    if (!token) {
        return res.status(401).send('Access denied');
    }
    jwt.verify(token,SECRET_KEY, (err, user) => {
        if (err) {
            return res.status(403).send('Invalid token');
        }
        req.user = user;
        next();
    });
};
const getAddress = async (req, res) => {
    const email = req.user.email;
    const userWallet = await User.findOne({email});
    const walletAddress = userWallet.publicKey;
    res.status(200).json(walletAddress);
}

const getTRXBalance = async (req,res)=>{
    const email = req.user.email;
    const userWallet = await User.findOne({email});
    const balance = userWallet.balance;
    res.json({ balance: balance })
}

const sendTrx = async(toAddress,amount,fromAddress,privateKey) => {
    tradeobj = await tronWeb.transactionBuilder.sendTrx(
        toAddress,
        amount*1000000,
        fromAddress
    );
    const signedtxn = await tronWeb.trx.sign(
        tradeobj,
        privateKey
    );
    return await tronWeb.trx.sendRawTransaction(signedtxn);
}

const updateBalance = async (req, res) => {
    const email = req.user.email;
    const userWallet = await User.findOne({email});
    const walletAddress = userWallet.publicKey;
    const privateKey = userWallet.privateKey;
    const balanceSun = await tronWeb.trx.getBalance(walletAddress);
    const balance = tronWeb.fromSun(balanceSun);
    if (balance >= 1.05) {
        try {
            const response = await
                sendTrx('TDQ6QofQZEB27PGArZUyDuu7vhukrBZ1eB', (balance - 1), walletAddress, privateKey);
            if (response.result === true) {
                const updatedBalance = userWallet.balance + (balance - 1);
                await User.updateOne(
                    {email},
                    {$set: {balance: updatedBalance}}
                );
                return res.status(200).json(balance - 1);
            } else {
                console.error('Transaction failed or result was not true', response);
            }
        } catch (err) {
            console.log(err);
        }

    }
    res.json('waiting');
}

const withdrawTRX = async (req,res) =>{
    const reciverAdress = req.body.address;
    const amount = req.body.amount;
    const email = req.user.email;
    const userWallet = await User.findOne({email});
    if (amount < userWallet.balance) {
        try{
            const response = await sendTrx(reciverAdress,amount,'TDQ6QofQZEB27PGArZUyDuu7vhukrBZ1eB',process.env.PRIVATE_KEY);
            if (response.result === true){
                const updatedBalance = userWallet.balance - amount;
                await User.updateOne(
                    { email },
                    { $set: { balance: updatedBalance } }
                );
                res.status(200).json('success');
            }
        }
        catch (err){
            console.log(err);
        }
    }
    else{
        res.json('insufficient balance')
    }

}

const placeBet = async (req,res)=>{
    const { choice, amount } = req.body;
    const email = req.user.email;
    if (!choice || !amount) {
        return res.status(400).json({ message: "Invalid bet data" });
    }
    const userWallet = await User.findOne({email});
    if (amount < userWallet.balance) {
        try{
            const existingBet = await Bets.findOne({ email });
            if (existingBet) {
                return res.status(409).send('bet already placed');
            }
            const newBalance = userWallet.balance -amount;
            await User.updateOne(
                { email },
                { $set: { balance: newBalance } }
            );
            const bet = new Bets({email,amount,choice});
            console.log(choice);
            await bet.save();
            res.send('bet placed successfully')
        }
        catch (err){
            console.log(err)
        }
    }
    else {
        res.json('insufficient balance')
    }
}

const validateBets = async (winningBet) => {
    try {
        const bets = await Bets.find({});
        for (const bet of bets) { // Use "of" to get each bet object directly
            const {email, amount, choice} = bet;
            if (choice === winningBet) {
                const user = await User.findOne({email});
                const newBalance = user.balance + (amount * 2);
                // Update the user's balance
                await User.updateOne(
                    {email},
                    {$set: {balance: newBalance}}
                );
            }
        }
        await Bets.deleteMany({});
        // console.log('validated');
    } catch (error) {
        console.error('Error during bet validation:', error);
    }
};


app.get('/get-balance', authenticateToken, getTRXBalance)
app.get('/get-address',authenticateToken,getAddress)
app.get('/update-balance',authenticateToken,updateBalance)
app.post('withdraw-trx',authenticateToken,withdrawTRX)
app.post('/place-bet',authenticateToken,placeBet)
app.get('/winning-bet', getWinningBet)



server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

