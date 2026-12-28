package java.util.concurrent;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/** Lo que usan las lecciones de java.util.concurrent y no trae la biblioteca del compilador. */
public class Executors {
    private Executors() {
    }

    public static ExecutorService newFixedThreadPool(int threads) {
        if (threads <= 0) {
            throw new IllegalArgumentException();
        }
        return new Pool(threads);
    }

    public static ExecutorService newSingleThreadExecutor() {
        return new Pool(1);
    }

    public static ExecutorService newCachedThreadPool() {
        return new Pool(64);
    }

    public static ExecutorService newVirtualThreadPerTaskExecutor() {
        return new Pool(64);
    }

    static final class Task<T> implements Future<T>, Runnable {
        private final Callable<T> work;
        private T value;
        private Throwable error;
        private boolean done;

        Task(Callable<T> work) {
            this.work = work;
        }

        @Override
        public void run() {
            T result = null;
            Throwable problem = null;
            try {
                result = work.call();
            } catch (Throwable e) {
                problem = e;
            }
            synchronized (this) {
                value = result;
                error = problem;
                done = true;
                notifyAll();
            }
        }

        @Override
        public synchronized T get() throws InterruptedException, ExecutionException {
            while (!done) {
                wait();
            }
            if (error != null) {
                throw new ExecutionException(error);
            }
            return value;
        }

        @Override
        public synchronized boolean isDone() {
            return done;
        }
    }

    static final class Pool implements ExecutorService {
        private static int pools;
        private final int number = ++pools;
        private final int limit;
        private final ArrayDeque<Runnable> queue = new ArrayDeque<>();
        private int threads;
        private int idle;
        private int alive;
        private boolean closed;

        Pool(int limit) {
            this.limit = limit;
        }

        @Override
        public synchronized void execute(Runnable task) {
            if (task == null) {
                throw new NullPointerException();
            }
            if (closed) {
                throw new RejectedExecutionException("pool shut down");
            }
            queue.add(task);
            if (idle > 0) {
                notify();
            } else if (threads < limit) {
                threads++;
                alive++;
                new Thread(this::serve, "pool-" + number + "-thread-" + threads).start();
            }
        }

        private void serve() {
            while (true) {
                Runnable task;
                synchronized (this) {
                    while (queue.isEmpty()) {
                        if (closed) {
                            alive--;
                            notifyAll();
                            return;
                        }
                        idle++;
                        try {
                            wait();
                        } catch (InterruptedException e) {
                            // sigue esperando trabajo
                        }
                        idle--;
                    }
                    task = queue.poll();
                }
                try {
                    task.run();
                } catch (Throwable e) {
                    System.err.println("Exception in thread \"" + Thread.currentThread().getName() + "\" " + e);
                }
            }
        }

        @Override
        public <T> Future<T> submit(Callable<T> task) {
            Task<T> future = new Task<>(task);
            execute(future);
            return future;
        }

        @Override
        public Future<?> submit(Runnable task) {
            return submit(() -> {
                task.run();
                return null;
            });
        }

        @Override
        public <T> List<Future<T>> invokeAll(Collection<? extends Callable<T>> tasks) throws InterruptedException {
            List<Future<T>> futures = new ArrayList<>();
            for (Callable<T> task : tasks) {
                futures.add(submit(task));
            }
            for (Future<T> future : futures) {
                try {
                    future.get();
                } catch (ExecutionException e) {
                    // cada uno guarda su error
                }
            }
            return futures;
        }

        @Override
        public synchronized void shutdown() {
            closed = true;
            notifyAll();
        }

        @Override
        public synchronized List<Runnable> shutdownNow() {
            List<Runnable> left = new ArrayList<>(queue);
            queue.clear();
            shutdown();
            return left;
        }

        @Override
        public synchronized boolean isShutdown() {
            return closed;
        }

        @Override
        public synchronized boolean isTerminated() {
            return closed && alive == 0;
        }

        @Override
        public synchronized boolean awaitTermination(long timeout, TimeUnit unit) throws InterruptedException {
            long end = System.currentTimeMillis() + unit.toMillis(timeout);
            while (!isTerminated()) {
                long left = end - System.currentTimeMillis();
                if (left <= 0) {
                    return false;
                }
                wait(left);
            }
            return true;
        }

        @Override
        public void close() {
            shutdown();
            try {
                synchronized (this) {
                    while (!isTerminated()) {
                        wait();
                    }
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }
}
