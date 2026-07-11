import mongoose from 'mongoose';
import { config } from './src/config/index.js';
import { User } from './src/models/User.js';

async function resetOwner() {
  try {
    await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/groweasy');
    const owner = await User.findOne({ role: 'OWNER' });
    if (owner) {
      owner.isFirstLogin = true;
      owner.password = 'temp'; // Or any temporary password
      await owner.save();
      console.log('Successfully reset OWNER to allow activation again.');
    } else {
      console.log('No OWNER found to reset.');
    }
  } catch (error) {
    console.error('Error resetting owner:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

resetOwner();
