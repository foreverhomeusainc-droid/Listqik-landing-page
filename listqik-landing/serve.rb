#!/usr/bin/env ruby
# Minimal static server (avoids WEBrick sendfile issues on some macOS setups)
require "socket"
require "uri"

ROOT = File.expand_path(__dir__)
PORT = (ENV["PORT"] || 8765).to_i
HOST = ENV["HOST"] || "127.0.0.1"

MIME = {
  ".html" => "text/html; charset=utf-8",
  ".css" => "text/css; charset=utf-8",
  ".js" => "application/javascript; charset=utf-8",
  ".mp4" => "video/mp4",
  ".json" => "application/json",
  ".svg" => "image/svg+xml",
  ".png" => "image/png",
  ".jpg" => "image/jpeg",
  ".webp" => "image/webp",
}.freeze

server = TCPServer.new(HOST, PORT)
puts "ListQik preview: http://#{HOST}:#{PORT}/"

loop do
  session = server.accept
  Thread.new(session) do |conn|
    begin
      line = conn.gets
      next unless line

      path = URI.decode_www_form_component(line.split[1].to_s.split("?").first)
      path = "/index.html" if path == "/" || path.empty?
      path = path.delete_prefix("/")
      file = File.expand_path(path, ROOT)

      unless file.start_with?(ROOT + File::SEPARATOR) && File.file?(file)
        conn.print "HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\n\r\n"
        next
      end

      ext = File.extname(file).downcase
      mime = MIME[ext] || "application/octet-stream"
      body = File.binread(file)
      conn.print [
        "HTTP/1.1 200 OK",
        "Content-Type: #{mime}",
        "Content-Length: #{body.bytesize}",
        "Connection: close",
        "",
        "",
      ].join("\r\n")
      conn.write body
    rescue StandardError
      conn.print "HTTP/1.1 500 Internal Server Error\r\n\r\n" rescue nil
    ensure
      conn.close rescue nil
    end
  end
end
