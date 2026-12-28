package java.util.concurrent.locks;

public class ReentrantLock implements Lock {
    private Thread owner;
    private int holds;

    @Override
    public synchronized void lock() {
        while (owner != null && owner != Thread.currentThread()) {
            try {
                wait();
            } catch (InterruptedException e) {
                // sigue esperando
            }
        }
        owner = Thread.currentThread();
        holds++;
    }

    @Override
    public synchronized boolean tryLock() {
        if (owner != null && owner != Thread.currentThread()) {
            return false;
        }
        owner = Thread.currentThread();
        holds++;
        return true;
    }

    @Override
    public synchronized void unlock() {
        if (owner != Thread.currentThread()) {
            throw new IllegalMonitorStateException();
        }
        if (--holds == 0) {
            owner = null;
            notify();
        }
    }
}
